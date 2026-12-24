import http from 'node:http';
import { createAuth } from './auth.mjs';
import { avatarProfile } from './identity.mjs';
import { serveFrontend } from './static.mjs';
import { libraryHandler } from './library.mjs';
import { reactions } from '../../apps/desktop/src/world/reactions.ts';
import { randomUUID, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { persistentFields, connectDatabase, workspaceStore } from './database.mjs';
import { pathToFileURL } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { WORLD, SPAWN, fixtures, fixtureDistance, canStand, zones } from '../../apps/desktop/src/world/map.ts';

const MAX_FILE = 20 * 1024 * 1024;
const clean = (value, max = 40) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value) ? value : fallback;
const profile = avatarProfile;
const makeRoom = (id, name, password = '') => ({ id, worldSeed: randomBytes(16).toString('hex'), name, private: !!password, salt: randomBytes(16).toString('hex'), password, players: new Map(), messages: [], events: [], notes: [], library:{folders:[],files:[]}, strokes: [], boards: {board:[]}, fixtureStates: {}, presentation: null, assets: new Map() });
const visibleMessage = (message, id) => !message.recipientId || message.playerId === id || message.recipientId === id;

export function createOfficeServer({ store = null, auth = null } = {}) {
  const rooms = new Map();
  rooms.set('nova-campus', makeRoom('nova-campus', 'Nova Campus'));
  const hydrate = row => { const room = Object.assign(makeRoom(row.id,row.name),row); room.strokes=room.boards.board||[]; rooms.set(room.id,room); return room; };
  const ready = (async()=>{ if(store){const row=await store.load('nova-campus');if(row)hydrate(row);else await store.create(rooms.get('nova-campus'));} })();
  const getRoom = async code => rooms.get(code)||[...rooms.values()].find(r=>r.worldSeed===code)||(store?await store.load(code).then(row=>row?hydrate(row):null):null);
  let queue=Promise.resolve(),closing=false;
  const clients = new Map();
  const sendNow = (socket, data) => { if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data)); };
  const broadcastNow = (room, data, except) => { for (const [socket, client] of clients) if (client.room === room && socket !== except) sendNow(socket, data); };
  const json = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); };
  const enqueue=work=>{const task=queue.then(work);queue=task.catch(()=>{});return task;};
  const handleLibrary=libraryHandler({clients,store,enqueue,broadcast:broadcastNow,json});
  const server = http.createServer(async (req, res) => {
    if(auth){if(!auth.cors(req,res))return json(res,403,{error:'Origin is not allowed.'});}
    else res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Nova-Request, X-File-Name, X-Folder-Id, X-Shelf-Id');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    try { await ready; } catch { return json(res,503,{error:'Database unavailable.'}); }
    const url = new URL(req.url || '/', 'http://localhost');
    if(url.pathname.startsWith('/auth/'))return auth?auth.handle(req,res,url,json):json(res,503,{error:'Account service unavailable.'});
    if(req.method==='GET'&&await serveFrontend(req,res,url))return;
    if(auth&&url.pathname!=='/health'){try{const identity=await auth.getSession(req);if(!identity)return json(res,401,{error:'Sign in to continue.'});if(!auth.canEnterWorkplace(identity.user))return json(res,403,{error:'Verify your email to enter your workplace.'});const member=[...clients.values()].find(c=>c.token===req.headers.authorization?.replace('Bearer ',''));if(member&&member.userId!==identity.user.id)return json(res,403,{error:'This workplace session belongs to another account.'});}catch{return json(res,503,{error:'Account service unavailable.'});}}
    if(url.pathname==='/library'||url.pathname.startsWith('/library/'))return handleLibrary(req,res,url);
    if (url.pathname === '/health') return json(res, 200, { status: 'ok', rooms: rooms.size, participants: clients.size });
    if (url.pathname === '/rooms') {try {const listing=store?await store.list():[...rooms.values()].filter(r=>!r.private);return json(res,200,listing.map(r=>({id:r.id,name:r.name,count:rooms.get(r.id)?.players.size||0})));}catch{return json(res,503,{error:'Database unavailable.'});}}
    if (url.pathname.startsWith('/assets/') && req.method === 'GET') {
      const token=req.headers.authorization?.replace('Bearer ','');
      const client=[...clients.values()].find(c=>c.token===token);
      if(!client)return json(res,401,{error:'Join the workplace to view its files.'});
      const id=url.pathname.split('/').pop();
      try {
        const asset=store?await store.getAsset(client.room.id,id):client.room.assets.get(id);
        if(asset){if(asset.purpose==='library'){const entry=client.room.library.files.find(file=>file.id===id);res.setHeader('Content-Disposition',`attachment; filename*=UTF-8''${encodeURIComponent(entry?.name||'resource')}`);}res.writeHead(200,{'Content-Type':asset.type,'Content-Length':asset.data.length,'Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; sandbox"});res.end(Buffer.from(asset.data));return;}
        return json(res,404,{error:'This file is not available in your workplace.'});
      }catch{return json(res,503,{error:'The file could not be loaded.'});}
    }

    if (url.pathname === '/upload' && req.method === 'POST') {
      const token = req.headers.authorization?.replace('Bearer ', '');
      const client = [...clients.values()].find(c => c.token === token);
      if (!client) return json(res, 401, { error: 'Join a room before uploading.' });
      const type = req.headers['content-type']?.split(';')[0];
      if (!['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/json'].includes(type)) return json(res, 415, { error: 'Choose a PDF, image, or PowerPoint deck.' });
      let size = 0; const chunks = [];
      try {
        for await (const chunk of req) { size += chunk.length; if (size > MAX_FILE) { json(res, 413, { error: 'Files must be under 20 MB.' }); return; } chunks.push(chunk); }
        if (!clients.has(client.socket)) return json(res, 401, { error: 'Room session ended.' });
        const data = Buffer.concat(chunks);
        if (type === 'application/json') { const deck = JSON.parse(data.toString()); if (!Array.isArray(deck.slides) || deck.slides.length > 200) throw new Error('Invalid deck'); }
        if ((store?await store.countAssets(client.room.id):[...client.room.assets.values()].filter(a=>a.purpose!=='library').length) >= 8) return json(res, 409, { error: 'Room file limit reached. Start a new room for more files.' });
        const id=randomUUID();if(store)await store.putAsset(client.room.id,id,{data,type});client.room.assets.set(id,{data,type});json(res,201,{url:`/assets/${id}`});
      } catch { if (!res.headersSent) json(res, 400, { error: 'The file could not be read.' }); }
      return;
    }
    json(res, 404, { error: 'Not found' });
  });
  const wss = new WebSocketServer({ server, maxPayload: 128 * 1024 });
  if(auth){auth.onSessionsRevoked=(userId,tokenHash)=>{for(const [socket,c] of clients)if(c.userId===userId&&(!tokenHash||c.sessionHash===tokenHash))socket.close(4401,'Session ended');};auth.onUserChanged=user=>{for(const [socket,c] of clients)if(c.userId===user.id){const p=c.room.players.get(c.id);Object.assign(p,user.avatar,{name:user.name.slice(0,24),photoUrl:user.photoUrl});broadcastNow(c.room,{type:'player',player:p});}};}
  const expirationTimer=auth?setInterval(()=>{for(const [socket,c] of clients)if(c.expiresAt<=Date.now())socket.close(4401,'Session expired');},60000):null;expirationTimer?.unref();
  wss.on('connection', (socket,req) => {
    const identityPromise=auth?auth.authorizeSocket(req).catch(()=>null):Promise.resolve(null);
    const joinTimeout = setTimeout(() => { if (!clients.has(socket)) socket.close(1008, 'Join timeout'); }, 15000);
    let pending=0;
    const handle = async raw => {
      const responses=[];const send=(...args)=>responses.push(()=>sendNow(...args));const broadcast=(...args)=>responses.push(()=>broadcastNow(...args));
      let dirtyRoom,fields,previous;
      try {
        await ready;

        // Recheck pending joins: a cookie may have been revoked since the socket opened.
        const identity=auth&&!clients.has(socket)?await auth.authorizeSocket(req):await identityPromise;if(auth&&(!identity||identity.expiresAt<=Date.now())){sendNow(socket,{type:'error',code:'AUTH_REQUIRED',message:'Sign in to enter a workplace.'});socket.close(4401,'Sign in required');return;}
        const message = JSON.parse(raw.toString()); let client = clients.get(socket);
        if (!client) {
          if (message.type !== 'join') return;
          let room;
          if (message.create) {
            if (rooms.size >= 100) return send(socket, { type: 'error', message: 'Room limit reached.' });
            const id = randomBytes(8).toString('hex'); const password = clean(message.password, 100);
            room = makeRoom(id, clean(message.roomName) || 'Team space', password);
            if (password) room.password = scryptSync(password, room.salt, 32).toString('hex');
            if(store)await store.create(room);
            rooms.set(id, room);
          } else room = await getRoom(clean(message.roomId||message.worldSeed,128).toLowerCase() || 'nova-campus');
          if (!room) return send(socket, { type: 'error', message: 'Room not found. Check the room code.' });
          if (room.private && !message.create) {
            const hash = scryptSync(clean(message.password, 100), room.salt, 32);
            if (!timingSafeEqual(hash, Buffer.from(room.password, 'hex'))) return send(socket, { type: 'error', message: 'That room password is incorrect.' });
          }
          if(socket.readyState!==WebSocket.OPEN)return;
          if (room.players.size >= 12) return send(socket, { type: 'error', message: 'This room is full (12 people).' });
          if(identity&&room.players.has(identity.user.id))return send(socket,{type:'error',message:'You are already in this workplace in another tab.'});
          if(identity)await auth.joined(identity.user.id,room.id,!!message.create);
          const id = identity?.user.id||randomUUID(); const p = { id, ...profile(identity?.user.avatar||message.profile), photoUrl:identity?.user.photoUrl||null, x: SPAWN.x + ((room.players.size % 4)-1.5) * 44, y: SPAWN.y + Math.floor(room.players.size/4)*40, direction: 'down', moving: false, hand: false, mic: false, camera: false, sharing: false, seated: false, seatId: null, reaction: '', reactionAt: 0, availability: 'available', statusText: '' };
          client = { id, room, userId:identity?.user.id, sessionHash:identity?.tokenHash, expiresAt:identity?.expiresAt, token: randomBytes(24).toString('hex'), socket, lastMessage: 0, windowStart: Date.now(), count: 0 };
          clients.set(socket, client); room.players.set(id, p); clearTimeout(joinTimeout);
          send(socket, { type: 'welcome', id, token: client.token, room: { id: room.id, name: room.name, private: room.private, worldSeed: room.worldSeed }, players: [...room.players.values()], messages: room.messages.filter(m=>visibleMessage(m,id)), events: room.events, notes: room.notes, strokes: room.strokes, boards: room.boards, fixtureStates: room.fixtureStates, presentation: room.presentation, library: room.library });
          broadcast(room, { type: 'player', player: p }, socket); return;
        }
        const now = Date.now(); if (now - client.windowStart > 1000) { client.windowStart = now; client.count = 0; }
        if (++client.count > 90) return;
        const { room, id } = client; const p = room.players.get(id);
        fields=message.type==='interact'&&fixtures.find(f=>f.id===message.fixtureId)?.type!=='lamp'?undefined:persistentFields[message.type];
        if(store&&fields){dirtyRoom=room;previous=Object.fromEntries(fields.map(field=>[field,structuredClone(room[field])]));}
        switch (message.type) {
          case 'move': {
            if (!Number.isFinite(message.x) || !Number.isFinite(message.y)) return;
            p.x = Math.max(40, Math.min(WORLD.width-40, message.x)); p.y = Math.max(40, Math.min(WORLD.height-40, message.y));
            p.direction = ['up', 'down', 'left', 'right'].includes(message.direction) ? message.direction : p.direction;
            p.moving = !!message.moving;if(p.moving)p.seatId=null;p.seated=!!p.seatId;
            broadcast(room, { type: 'player', player: p }, socket); break;
          }
          case 'interact': {
            const fixture=fixtures.find(f=>f.id===message.fixtureId);
            if(!fixture?.label||fixtureDistance(fixture,p.x,p.y)>150)return send(socket,{type:'error',message:'Walk closer to interact with that component.'});
            if(now-(client.lastInteraction||0)<250)return;
            if(fixture.type==='chair') {
              if([...room.players.values()].some(other=>other.id!==id&&other.seatId===fixture.id))return send(socket,{type:'error',message:'That seat is occupied. Choose another chair.'});
              const x=fixture.x+fixture.w/2,y=fixture.y+fixture.h-8;
              if(!canStand(x,y))return;
              p.seated=p.seatId!==fixture.id;p.seatId=p.seated?fixture.id:null;p.moving=false;
              if(p.seated){p.x=x;p.y=y;p.direction='down';}
              broadcast(room,{type:'player',player:p});
            }
            if(fixture.type==='lamp'){room.fixtureStates[fixture.id]=room.fixtureStates[fixture.id]===false;broadcast(room,{type:'fixture-state',fixtureId:fixture.id,on:room.fixtureStates[fixture.id]});}
            client.lastInteraction=now;
            broadcast(room,{type:'interaction',interaction:{id:randomUUID(),fixtureId:fixture.id,playerId:id,startedAt:now}});
            break;
          }
          case 'status': {
            for (const key of ['hand', 'mic', 'camera', 'sharing']) if (typeof message[key] === 'boolean') p[key] = message[key];
            if (['available','focus','away'].includes(message.availability)) p.availability = message.availability;
            if (typeof message.statusText === 'string') p.statusText = clean(message.statusText,60);
            if (typeof message.reaction === 'string' && reactions.some(reaction=>reaction.emoji===message.reaction)) { p.reaction = message.reaction; p.reactionAt = now; }
            broadcast(room, { type: 'player', player: p }); break;
          }
          case 'chat': {
            const text = clean(message.text, 1200); if (!text || now - client.lastMessage < 300) return; client.lastMessage = now;
            const chat = { id: randomUUID(), playerId: id, name: p.name, color: p.shirt, text, time: now, kind: message.kind === 'question' ? 'question' : 'message' };
            if (message.recipientId) {
              if (message.recipientId===id || !room.players.has(message.recipientId)) return send(socket,{type:'error',message:'That teammate is no longer in this workplace.'});
              chat.recipientId=message.recipientId;
            } else if (message.zoneId) {
              if (!zones.some(z=>z.id===message.zoneId)) return;
              chat.zoneId=message.zoneId;
            }
            if (message.replyTo) {
              const parent=room.messages.find(m=>m.id===message.replyTo);
              const sameConversation=parent && (chat.recipientId ? parent.recipientId && [parent.playerId,parent.recipientId].every(person=>person===id||person===chat.recipientId) : !parent.recipientId&&parent.zoneId===chat.zoneId);
              if (!sameConversation) return;
              chat.replyTo=parent.id;
            }
            room.messages.push(chat); room.messages = room.messages.slice(-100);
            if(chat.recipientId){for(const [target,c] of clients)if(c.room===room&&visibleMessage(chat,c.id))send(target,{type:'chat',message:chat});}
            else broadcast(room, { type: 'chat', message: chat }); break;
          }
          case 'profile': { if(identity){const user=await auth.saveAvatar(identity.user.id,message.profile);Object.assign(p,user.avatar);}else Object.assign(p,profile(message.profile)); broadcast(room,{type:'player',player:p}); break; }
          case 'event-create': {
            const title=clean(message.title,80),startAt=message.startAt,duration=message.duration;
            if(!title||!Number.isFinite(startAt)||startAt<now-60000||startAt>now+90*86400000||!Number.isInteger(duration)||duration<5||duration>240||!zones.some(z=>z.id===message.zoneId))return send(socket,{type:'error',message:'Choose a meeting time within the next 90 days and a duration of 5–240 minutes.'});
            room.events=room.events.filter(event=>event.startAt+event.duration*60000>now-86400000);
            if(room.events.length>=80)return send(socket,{type:'error',message:'The agenda is full. Remove an old meeting to add another.'});
            room.events.push({id:randomUUID(),title,startAt,duration,zoneId:message.zoneId,creatorId:id,creatorName:p.name});
            room.events.sort((a,b)=>a.startAt-b.startAt);broadcast(room,{type:'events',events:room.events});break;
          }
          case 'event-delete': {room.events=room.events.filter(event=>event.id!==message.id||event.creatorId!==id);broadcast(room,{type:'events',events:room.events});break;}
          case 'note-create': {
            const text=clean(message.text,2000);if(!text||!zones.some(z=>z.id===message.zoneId))return;
            if(now-(client.lastNote||0)<500)return;client.lastNote=now;
            room.notes.push({id:randomUUID(),text,zoneId:message.zoneId,authorId:id,authorName:p.name,time:now});room.notes=room.notes.slice(-100);broadcast(room,{type:'notes',notes:room.notes});break;
          }
          case 'note-delete': {room.notes=room.notes.filter(note=>note.id!==message.id||note.authorId!==id);broadcast(room,{type:'notes',notes:room.notes});break;}
          case 'stroke': {
            const boardId=clean(message.boardId)||'board';
            if(!fixtures.some(f=>f.id===boardId&&f.type==='board'))return;
            const board=room.boards[boardId]||=[];
            const stroke = message.stroke;
            if (!Array.isArray(stroke?.points) || stroke.points.length < 2 || stroke.points.length > 600 || !stroke.points.every(pt => Array.isArray(pt) && pt.length === 2 && pt.every(n => Number.isFinite(n) && n >= 0 && n <= 1))) return;
            if (Object.values(room.boards).reduce((sum,strokes)=>sum+strokes.length,0) >= 1500) return send(socket, { type: 'error', message: 'Whiteboard is full. Clear it to keep drawing.' });
            const valid = { id: randomUUID(), color: color(stroke.color, '#8b7cf8'), width: [2, 4, 8].includes(stroke.width) ? stroke.width : 4, points: stroke.points };
            board.push(valid);if(boardId==='board')room.strokes=board;broadcast(room,{type:'stroke',boardId,stroke:valid}); break;
          }
          case 'clear-board': {const boardId=clean(message.boardId)||'board';if(!fixtures.some(f=>f.id===boardId&&f.type==='board'))return;room.boards[boardId]=[];if(boardId==='board')room.strokes=[];broadcast(room,{type:'clear-board',boardId});break;}
          case 'presentation': {
            if (room.presentation && room.presentation.ownerId !== id) return send(socket, { type: 'error', message: 'Someone is already presenting.' });
            if (!message.source) { room.presentation = null; broadcast(room, { type: 'presentation', source: null }); break; }
            const source = message.source;
            if (!['pdf', 'image', 'slides', 'screen'].includes(source.kind)) return;
            if (source.kind !== 'screen') {const assetId=clean(source.url,100).split('/').pop();if(!room.assets.has(assetId)&&!(store&&await store.getAsset(room.id,assetId)))return;}
            room.presentation = { kind: source.kind, name: clean(source.name, 120), url: clean(source.url, 100), page: Math.max(1, Math.min(200, Math.floor(source.page) || 1)), ownerId: id, ownerName: p.name, zoneId: zones.some(z=>z.id===source.zoneId)?source.zoneId:'stage' };
            broadcast(room, { type: 'presentation', source: room.presentation }); break;
          }
          case 'slide': if (room.presentation?.ownerId === id && Number.isInteger(message.page)) { room.presentation.page = Math.max(1, Math.min(200, message.page)); broadcast(room, { type: 'presentation', source: room.presentation }); } break;
          case 'signal': {
            const target = [...clients.values()].find(c => c.id === message.target && c.room === room);
            if (target && JSON.stringify(message.data).length < 20000) send(target.socket, { type: 'signal', from: id, data: message.data }); break;
          }
        }
      } catch { if(previous)Object.assign(dirtyRoom,previous);responses.length=0;send(socket,{type:'error',message:'The request could not be processed.'});dirtyRoom=null; }
      finally {
        try {if(dirtyRoom)await store.save(dirtyRoom,fields);for(const respond of responses)respond();}
        catch {Object.assign(dirtyRoom,previous);dirtyRoom.strokes=dirtyRoom.boards.board||[];sendNow(socket,{type:'error',message:'The database could not save your change. Please try again.'});}
      }
    };
    socket.on('message',raw=>{if(closing)return;if(pending>=120){socket.close(1008,'Too many pending requests');return;}pending++;queue=queue.then(()=>handle(raw)).catch(()=>sendNow(socket,{type:'error',message:'Request failed.'})).finally(()=>{pending--;});});
    socket.on('close', () => {
      clearTimeout(joinTimeout); const client = clients.get(socket); if (!client) return;
      clients.delete(socket); const { room, id } = client; room.players.delete(id); broadcastNow(room, { type: 'left', id });
      if (room.presentation?.ownerId === id) { room.presentation = null; broadcastNow(room, { type: 'presentation', source: null }); }
      if (!room.players.size) { room.assets.clear(); if (room.id !== 'nova-campus') rooms.delete(room.id); }
    });
    socket.on('error', () => socket.close());
  });
  return { server, wss, rooms, ready, close: async () => {closing=true;if(expirationTimer)clearInterval(expirationTimer);await queue;await new Promise(resolve=>{for(const socket of wss.clients)socket.terminate();wss.close();server.close(resolve);});await store?.close();} };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const bindHost = process.env.HOST || '127.0.0.1';
    const localPreview = process.env.NODE_ENV !== 'production'
      && process.env.NOVA_LOCAL_SKIP_EMAIL_VERIFICATION === 'true'
      && ['127.0.0.1', '::1'].includes(bindHost);
    const database=await connectDatabase();const store=workspaceStore(database);const service=createOfficeServer({store,auth:createAuth(database, { localPreview })});await service.ready;
    const port=Number(process.env.PORT||3001);service.server.listen(port,bindHost,()=>console.log(`Nova room server listening on http://localhost:${port} (PostgreSQL connected${localPreview ? ', local email verification optional' : ''})`));
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{void service.close().then(()=>process.exit(0));});
  } catch { console.error('Nova could not start. Check DATABASE_URL in the root .env and run pnpm db:migrate.');process.exitCode=1; }
}
