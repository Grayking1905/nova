import { useAuth } from './hooks/useAuth';
import { AuthScreen } from './components/auth/AuthScreen';
import { AccountEmailScreen } from './components/auth/AccountEmailScreen';
import { AuthWelcome, AuthSplash } from './components/auth/AuthWelcome';
import { ProfileDialog } from './components/auth/ProfileDialog';
import { UserPhoto } from './components/auth/UserPhoto';
import { FocusSession } from './world/components/FocusSession';
import { ResourceLibrary } from './world/components/ResourceLibrary';
import { ReactionPicker } from './world/components/ReactionPicker';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, CalendarDays, Gamepad2, Timer, Search, Camera, CameraOff, Check, ChevronDown, Coffee, Copy, DoorOpen, FileUp, Hand, Headphones, HelpCircle, LayoutGrid, LockKeyhole, Maximize2, MessageCircle, Mic, MicOff, Minus, MonitorUp, Navigation, PenTool, Plus, Radio, Settings2, Smile, Users, Volume2, VolumeX, X } from 'lucide-react';
import type { Avatar, JoinOptions, Player } from './types';
import { useRoom, API } from './hooks/useRoom';
import { useMedia } from './hooks/useMedia';
import World from './world/World';
import { CampusMiniMap } from './world/components/CampusMiniMap';
import { RoomActivities } from './world/components/RoomActivities';
import { BreakGame } from './world/components/BreakGame';
import { audible, availableSeat, fixtures, fixtureDistance, interactionPoint, presentationPoint, zoneAt, zones } from './world/map';
import type { Fixture } from './world/map';
import { followPoint } from './world/follow';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AvatarEditor } from './components/AvatarEditor';
import { AvatarEditorDialog } from './components/AvatarEditorDialog';
import { CampusFinder, RoomIcon } from './components/CampusFinder';
import { WorkspacePanel } from './components/WorkspacePanel';
import type { Panel } from './components/WorkspacePanel';
import { availabilityLabels } from './components/workspaceContent';
import { AvatarPreview } from './components/AvatarPreview';
import { Dialog } from './components/Dialog';
import { Whiteboard } from './components/Whiteboard';
import { MediaView } from './components/MediaView';
import { PresentationView } from './components/PresentationView';
import { parsePowerPoint } from './presentation/pptx';
import './index.css';

const defaultAvatar:Avatar={name:'',skin:'#d8a17b',hair:'#302332',shirt:'#8a70bc',style:'short'};


function readEmailAction(): { action: 'verify' | 'reset'; token: string } | null {
  const params = new URLSearchParams(location.hash.slice(1));
  const action = params.get('action');
  return action === 'verify' || action === 'reset' ? { action, token: params.get('token') || '' } : null;
}

function App() {
  const auth = useAuth();
  const [emailAction, setEmailAction] = useState(readEmailAction);
  useEffect(() => {
    const updateAction = () => setEmailAction(readEmailAction());
    window.addEventListener('hashchange', updateAction);
    return () => window.removeEventListener('hashchange', updateAction);
  }, []);
  const [recoveryEmail, setRecoveryEmail] = useState<string | null>(null);
  const [preferSignIn, setPreferSignIn] = useState(false);
  const [showAccount, setShowAccount] = useState(() => new URLSearchParams(location.search).has('room'));
  function openAccount(signIn: boolean) {
    setPreferSignIn(signIn);
    setShowAccount(true);
    window.scrollTo(0, 0);
  }
  const returnToAccount = () => {
    if (emailAction) history.replaceState(history.state, '', location.pathname + location.search);
    setEmailAction(null);
    setRecoveryEmail(null);
    openAccount(true);
  };

  if (auth.loading) return <AuthSplash/>;
  if (emailAction) return <AccountEmailScreen key={emailAction.token} mode={emailAction.action} token={emailAction.token} auth={auth} onBack={returnToAccount}/>;
  if (recoveryEmail !== null) return <AccountEmailScreen mode="forgot" email={recoveryEmail} auth={auth} onBack={returnToAccount}/>;
  if (!auth.user && !showAccount) return <WelcomeScreen onEnter={()=>openAccount(false)} onSignIn={()=>openAccount(true)}/>;
  if (!auth.user) return <AuthScreen auth={{...auth, signedOut:preferSignIn}} onForgot={setRecoveryEmail}/>;
  if (auth.user.emailVerificationRequired !== false && !auth.user.emailVerifiedAt) return <AccountEmailScreen mode="pending" auth={auth} onBack={auth.logout}/>;
  return <><WorkplaceApp key={auth.user.id} auth={auth}/>{auth.welcome&&<AuthWelcome user={auth.user} warning={auth.warning} onClose={auth.dismissWelcome}/>}</>;
}

const usesOverlayPanel = () => matchMedia('(max-width: 850px)').matches;

function WorkplaceApp({auth}:{auth:ReturnType<typeof useAuth>}){
  const room=useRoom();const [avatar,setAvatar]=useState<Avatar>(()=>({...defaultAvatar,...auth.user!.avatar,name:auth.user!.name.slice(0,24)}));const [joinOpen,setJoinOpen]=useState(false);const [joinMode,setJoinMode]=useState<'public'|'join'|'create'>(new URLSearchParams(location.search).has('room')?'join':'public');
  const [roomCode,setRoomCode]=useState(new URLSearchParams(location.search).get('room')||'');const [password,setPassword]=useState('');const [roomName,setRoomName]=useState('Our creative space');const [publicRooms,setPublicRooms]=useState<{id:string;name:string;count:number}[]>([]);const [selectedRoom,setSelectedRoom]=useState('nova-campus');
  const [panel,setPanel]=useState<Panel>('chat');const [question,setQuestion]=useState(false);const [modal,setModal]=useState<'present'|'board'|'help'|'settings'|'arcade'|'books'|'moments'|'avatar'|'profile'|'finder'|null>(null);const [notice,setNotice]=useState('');
  const [joining,setJoining]=useState(false);
  const [focusOpen,setFocusOpen]=useState(false);
  const [selectedShelf,setSelectedShelf]=useState(fixtures.find(f=>f.type==='shelf')!.id);
  const [selectedBoard,setSelectedBoard]=useState('board');const [presentationZone,setPresentationZone]=useState('stage');
  const [zoom,setZoom]=useState(3.1);const [target,setTarget]=useState<{x:number;y:number;nonce:number}|null>(null);const [nearby,setNearby]=useState<Fixture>();const [reactions,setReactions]=useState(false);const [deafened,setDeafened]=useState(false);const [presentationOpen,setPresentationOpen]=useState(true);const [uploading,setUploading]=useState(false);const [notifications,setNotifications]=useState(false);
  const [conversation,setConversation]=useState('campus');const [lastRead,setLastRead]=useState(()=>Date.now());
  const [followId,setFollowId]=useState<string|null>(null);const followGoal=useRef({x:0,y:0});
  const [presenceOpen,setPresenceOpen]=useState(false);const [statusDraft,setStatusDraft]=useState('');const [compact,setCompact]=useState(usesOverlayPanel);const [theme,setTheme]=useState(()=>localStorage.getItem('nova-theme')==='dusk'?'dusk':'day');
  const [captureSources,setCaptureSources]=useState<{id:string;name:string;thumbnail:string}[]|null>(null);
  const chatInput=useRef<HTMLInputElement>(null);const fileInput=useRef<HTMLInputElement>(null);const lastJoin=useRef<JoinOptions|null>(null);const pendingInteraction=useRef<string|null>(null);
  const media=useMedia({id:room.id,players:room.players,connected:room.status==='connected',presentationZone:room.presentation?.zoneId,send:room.send,onError:setNotice});
  const me=room.players.find(p=>p.id===room.id);const currentZone=me?zoneAt(me.x,me.y):undefined;const nearPeople=me?room.players.filter(p=>p.id!==me.id&&audible(me,p,room.presentation?.zoneId)):[];
  const unread=room.messages.filter(m=>m.playerId!==room.id&&m.time>lastRead).length;
  const showPanel = (next: Panel) => { setPanel(next); setCompact(false); };
  const openFinder = useCallback(() => {
    setReactions(false);
    setNotifications(false);
    setPresenceOpen(false);
    setModal('finder');
  }, []);
  useEffect(() => {
    if (room.status !== 'connected') return;
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      openFinder();
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [room.status, openFinder]);
  const writeMessage = () => {
    showPanel('chat');
    requestAnimationFrame(() => chatInput.current?.focus());
  };
  useEffect(() => {
    if (!notifications && !presenceOpen) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest('.notification-anchor')) setNotifications(false);
      if (!target.closest('.self-summary')) setPresenceOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setNotifications(false); setPresenceOpen(false); }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [notifications, presenceOpen]);
  const {setSignalHandler}=room;
  useEffect(()=>{setSignalHandler(media.handleSignal);},[setSignalHandler,media.handleSignal]);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(timer);},[notice]);
  useEffect(()=>{if(!joinOpen)return;const controller=new AbortController();fetch(`${API}/rooms`,{credentials:'include',signal:controller.signal}).then(r=>r.json()).then(setPublicRooms).catch(()=>{});return()=>controller.abort();},[joinOpen]);
  const navigate=useCallback((x:number,y:number)=>setTarget(previous=>({x,y,nonce:(previous?.nonce||0)+1})),[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('nova-theme',theme);},[theme]);
  useEffect(()=>{if(!followId)return;const player=room.players.find(p=>p.id===followId);if(!player)return;const goal=followGoal.current;if(Math.hypot(player.x-goal.x,player.y-goal.y)>50||zoneAt(player.x,player.y)?.id!==zoneAt(goal.x,goal.y)?.id){followGoal.current={x:player.x,y:player.y};const point=followPoint(player);navigate(point.x,point.y);}},[followId,room.players,navigate]);
  const follow=(id:string|null)=>{setFollowId(id);if(id){const player=room.players.find(p=>p.id===id);if(player){followGoal.current={x:player.x,y:player.y};const point=followPoint(player);navigate(point.x,point.y);}}else if(me)navigate(me.x,me.y);};
  const walkTo=(x:number,y:number)=>{if(usesOverlayPanel())setCompact(true);setFollowId(null);pendingInteraction.current=null;navigate(x,y);};
  const interact=(fixture:Fixture)=>{
    room.send({type:'interact',fixtureId:fixture.id});
    if(fixture.type==='board'){setSelectedBoard(fixture.id);setModal('board');}
    else if(fixture.type==='desk')setFocusOpen(true);
    else if(['screen','podium'].includes(fixture.type)){setPresentationZone(fixture.zoneId);setModal('present');}
    else if(fixture.type==='arcade')setModal('arcade');
    else if(fixture.type==='shelf'){setSelectedShelf(fixture.id);setModal('books');}
    else if(fixture.type==='noticeboard'){if(fixture.id==='hub-directory')showPanel('spaces');else setModal('moments');}
    else if(fixture.type==='coffee'){room.send({type:'status',reaction:'☕'});setNotice('One fresh coffee, coming up. Take a moment to recharge.');}
    else if(fixture.type==='plant')setNotice('A little water, a little care. Your plant is looking happy.');
    else if(fixture.type==='fountain')setNotice('A little pause by the water. Take a breath and enjoy the garden.');
    else if(fixture.type==='clock')setNotice(`Campus time · ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`);
    else if(fixture.type==='table'){if(fixture.variant==='reception'){room.send({type:'status',reaction:'💜'});setNotice('Welcome to Nova. Pick a space and make yourself at home.');}else{writeMessage();setNotice('Bring an idea to the table. Your room chat is ready.');}}
    else if(fixture.type==='door'){const z=zones.find(z=>z.id===fixture.zoneId)!;const inside=me&&zoneAt(me.x,me.y)?.id===z.id;const point=inside?{x:fixture.x+fixture.w/2,y:fixture.y+(fixture.y===z.y?-65:80)}:z.entry;navigate(point.x,point.y);}
  };
  const requestInteraction=(id:string,seatX?:number)=>{
    if(usesOverlayPanel())setCompact(true);
    setFollowId(null);
    pendingInteraction.current=null;
    const f=fixtures.find(item=>item.id===id);
    if(!f||!me)return;
    const seat=f.type==='sofa'||f.type==='chair';
    const point=seat?availableSeat(f,{...me,x:seatX??me.x},room.players):interactionPoint(f);
    if(!point){setNotice('That seat is occupied. Choose another seat.');return;}
    const close=seat||f.type==='lamp'||f.type==='plant'?Math.hypot(point.x-me.x,point.y-me.y)<5:fixtureDistance(f,me.x,me.y)<90;
    if(me.seatId===id||(!me.moving&&close)){interact(f);return;}
    pendingInteraction.current=id;
    navigate(point.x,point.y);
    setNotice(`Walking to ${zones.find(z=>z.id===f.zoneId)?.name}…`);
  };
  const onMove=(p:Pick<Player,'x'|'y'|'direction'|'moving'|'seated'>)=>{room.move(p);if(!p.moving&&pendingInteraction.current){const f=fixtures.find(item=>item.id===pendingInteraction.current);pendingInteraction.current=null;if(f&&fixtureDistance(f,p.x,p.y)<85)interact(f);}};
  const submitJoin=async(event:React.FormEvent)=>{event.preventDefault();if(joining||!avatar.name.trim())return;setJoining(true);room.setError('');try{const account=await auth.saveAvatar(avatar);const options:JoinOptions={profile:account.avatar,roomId:joinMode==='public'?selectedRoom:roomCode.trim(),password,create:joinMode==='create',roomName};lastJoin.current=options;room.join(options);}catch(error){room.setError(error instanceof Error?error.message:'Unable to join. Please try again.');}finally{setJoining(false);}};
  const leave=()=>{setPanel('chat');setCompact(usesOverlayPanel());setNotifications(false);setReactions(false);setQuestion(false);setFocusOpen(false);setConversation('campus');setLastRead(Date.now());setFollowId(null);setPresenceOpen(false);media.stopAll();room.leave();setJoinOpen(false);setModal(null);setTarget(null);setNearby(undefined);pendingInteraction.current=null;setNotice('');};
  const upload=async(file?:File)=>{
    if(!file)return;if(file.size>20*1024*1024){setNotice('Choose a file smaller than 20 MB.');return;}setUploading(true);
    try{
      const extension=file.name.split('.').pop()?.toLowerCase();let blob:Blob=file;let kind:'pdf'|'image'|'slides';
      if(extension==='pptx'){kind='slides';const deck=await parsePowerPoint(file);blob=new Blob([JSON.stringify(deck)],{type:'application/json'});}
      else if(extension==='pdf'){kind='pdf';blob=new Blob([file],{type:'application/pdf'});}
      else if(['png','jpg','jpeg','webp'].includes(extension||'')){kind='image';blob=new Blob([file],{type:extension==='png'?'image/png':extension==='webp'?'image/webp':'image/jpeg'});}
      else throw new Error('Choose PDF, PPTX, PNG, JPG, or WebP. For legacy .ppt files, share the PowerPoint window.');
      const url=await room.upload(blob);media.stopShare();room.send({type:'presentation',source:{kind,url,name:file.name,page:1,zoneId:presentationZone}});setModal(null);setPresentationOpen(true);const point=presentationPoint(presentationZone);navigate(point.x,point.y);
    }catch(error){setNotice(error instanceof Error?error.message:'Unable to open this presentation.');}finally{setUploading(false);}
  };
  const shareScreen=async()=>{if(await media.startShare()){room.send({type:'presentation',source:{kind:'screen',name:`${avatar.name}'s screen`,url:'',page:1,zoneId:presentationZone}});setModal(null);setPresentationOpen(true);const point=presentationPoint(presentationZone);navigate(point.x,point.y);}};
  const chooseScreen=async()=>{if(window.electronAPI){try{setCaptureSources(await window.electronAPI.getScreenSources());setModal(null);}catch{setNotice('Screen sources are unavailable. Check your system screen recording permissions.');}}else await shareScreen();};
  const stopPresentation=()=>{media.stopShare();room.send({type:'presentation',source:null});};
  const presentationStream=room.presentation?.ownerId===room.id?media.localScreen:media.remotes.find(p=>p.id===room.presentation?.ownerId)?.screen||null;
  const copyInvite=async()=>{if(!room.room)return;const url=`${location.protocol==='file:'?'http://localhost:5173':location.origin}/?room=${room.room.id}`;try{await navigator.clipboard.writeText(url);setNotice('Room invite copied. Share the password separately for a private room.');}catch{setNotice(`Join code or world seed: ${room.room.id}`);}};

  if(room.status==='idle'||room.status==='connecting')return <div className="landing"><WelcomeScreen onEnter={()=>setJoinOpen(true)} onHelp={()=>setModal('help')} user={auth.user!} onProfile={()=>setModal('profile')}/>
    {joinOpen&&<Dialog title="Make yourself at home." onClose={()=>{setJoinOpen(false);if(room.status==='connecting')room.leave();}} wide><form onSubmit={submitJoin} className="join-form"><AvatarEditor avatar={avatar} onChange={setAvatar}/><section className="join-room"><span className="eyebrow">CHOOSE YOUR SPACE</span><h3>There’s a place for you.</h3><p>Join your team or open a space of your own.</p><div className="segmented">{(['public','join','create'] as const).map(mode=><button key={mode} type="button" className={joinMode===mode?'active':''} onClick={()=>setJoinMode(mode)}>{mode==='public'?'Explore':mode==='join'?'Join room':'Create room'}</button>)}</div>{joinMode==='public'?<div className="room-options">{(publicRooms.length?publicRooms:[{id:'nova-campus',name:'Nova Campus',count:0}]).map(item=><button type="button" className={`room-option ${selectedRoom===item.id?'selected':''}`} key={item.id} onClick={()=>setSelectedRoom(item.id)}><span className="room-option-icon"><LayoutGrid size={22}/></span><span><strong>{item.name}</strong><small>{item.count} people inside · Public workspace</small></span>{selectedRoom===item.id&&<Check size={18}/>}</button>)}</div>:<><label className="field-label">{joinMode==='create'?'Room name':'Join code or world seed'}<input required maxLength={128} value={joinMode==='create'?roomName:roomCode} onChange={e=>joinMode==='create'?setRoomName(e.target.value):setRoomCode(e.target.value)} placeholder={joinMode==='create'?'Team name':'Paste a join code or world seed'}/></label><label className="field-label">Password {joinMode==='create'&&<small>(optional · makes the room private)</small>}<input type="password" maxLength={100} value={password} onChange={e=>setPassword(e.target.value)} placeholder={joinMode==='create'?'Leave empty for a public room':'Password if this room is private'}/></label></>}{room.error&&<p className="form-error" role="alert">{room.error}</p>}<div className="join-bottom"><div className="privacy-note"><MicOff size={17}/><span>Microphone and camera start off.<br/>Turn them on when you’re ready.</span></div><button className="primary-button" disabled={joining||room.status==='connecting'||!avatar.name.trim()}>{joining||room.status==='connecting'?'Joining your workplace…':'Let’s head inside'}<ArrowRight size={17}/></button></div></section></form></Dialog>}
    {modal==='profile'&&<ProfileDialog auth={auth} onClose={()=>setModal(null)} onSave={async details=>{const account=await auth.saveProfile(details);setAvatar(account.avatar);return account;}}/>}
    {modal==='help'&&<HelpDialog onClose={()=>setModal(null)}/ >}
  </div>;

  return <div className={`workplace ${compact?'focus-view':''}`}><header className="app-header">
      <div className="office-logo">nova<span aria-hidden="true">✳</span></div>
      <span className="header-divider"/>
      <div className="workspace-heading">
        <strong>{room.room?.name}</strong>
        <span>{room.room?.private ? <LockKeyhole size={11}/> : <span className="status-dot"/>}
          {room.room?.private ? 'Private space' : 'Public space'}
        </span>
      </div>
      <button className="finder-trigger" onClick={openFinder} aria-label="Find people and rooms" aria-keyshortcuts="Control+k Meta+k">
        <Search size={17}/><span>Find people or rooms</span><kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <div className="header-actions">
        <button className="team-stack" title="View people" onClick={()=>showPanel('people')} aria-label={`View ${room.players.length} people online`}>
          {room.players.slice(0,3).map(p=><span key={p.id} aria-hidden="true"><AvatarPreview avatar={p} size={36} portrait still/></span>)}
          <strong>{room.players.length} online</strong>
        </button>
        <button className="invite-button" aria-label="Invite people" onClick={copyInvite}><Plus size={17}/> Invite</button>
        <div className="notification-anchor"><button className="icon-btn" aria-expanded={notifications} aria-label={unread?`Recent activity, ${unread} new messages`:'Recent activity'} onClick={()=>{setNotifications(!notifications);setLastRead(Date.now());}}><Bell size={19}/>{unread>0&&<span className="notification-count">{Math.min(unread,9)}</span>}</button>{notifications&&<div className="notification-popover"><strong>Around your campus</strong>{room.messages.slice(-4).reverse().map(m=><button className="activity-item" key={m.id} onClick={()=>{setConversation(m.recipientId?`dm:${m.playerId===room.id?m.recipientId:m.playerId}`:m.zoneId?'room':'campus');if(m.zoneId){const z=zones.find(z=>z.id===m.zoneId);if(z)walkTo(z.entry.x,z.entry.y);}showPanel('chat');setQuestion(false);setNotifications(false);}}><small>{m.recipientId?'💌 DIRECT MESSAGE':m.zoneId?zones.find(z=>z.id===m.zoneId)?.name:'CAMPUS CHAT'}</small><span><b>{m.name}</b> · {m.text.slice(0,90)}</span></button>)}{!room.messages.length&&<p>A fresh start. Say hello to your team.</p>}<button className="small-button" onClick={()=>{showPanel('chat');setNotifications(false);}}>Open chat <ArrowRight size={13}/></button></div>}</div><button className="icon-btn" aria-label="Settings" onClick={()=>setModal('settings')}><Settings2 size={19}/></button>
        <button className="account-header-button" aria-label="Your profile" title="Your profile" onClick={()=>setModal('profile')}><UserPhoto name={auth.user!.name} url={auth.user!.photoUrl}/></button>
      </div></header>
    <div className="workspace-body"><nav className="activity-rail" aria-label="Workspace navigation">
      {([
        {id:'spaces',label:'Explore',icon:LayoutGrid},
        {id:'chat',label:'Chat',icon:MessageCircle},
        {id:'people',label:'People',icon:Users},
        {id:'agenda',label:'Agenda',icon:CalendarDays}
      ] as const).map(({id,label,icon:Icon})=>{
        const active = panel===id && !compact;
        return <button key={id} aria-label={label} title={label} aria-expanded={active}
          data-panel={id} className={active ? 'active' : ''} onClick={()=>active ? setCompact(true) : showPanel(id)}>
          <Icon size={22}/><span>{label}</span>
        </button>;
      })}
      <span className="rail-divider"/>
      <button aria-label="Whiteboard" title="Walk to whiteboard" onClick={()=>requestInteraction(fixtures.find(f=>f.zoneId===currentZone?.id&&f.type==='board')?.id||'board')}><PenTool size={21}/><span>Sketch</span></button>
      <button aria-label="Focus timer" title="Focus timer" onClick={()=>setFocusOpen(true)}><Timer size={21}/><span>Focus</span></button>
      <button aria-label="Take a game break" title="Take a game break" onClick={()=>requestInteraction('lounge-arcade')}><Gamepad2 size={22}/><span>Play</span></button>
      <button className="rail-help" aria-label="Movement help" title="Movement help" onClick={()=>setModal('help')}><HelpCircle size={21}/><span>Guide</span></button>
    </nav>
    <main className="world-main">
      <div className="world-viewport">
      {me&&<World me={me} players={room.players} messages={room.messages} interactions={room.interactions} fixtureStates={room.fixtureStates} presentationZone={room.presentation?.zoneId} onRequest={(f,x)=>requestInteraction(f.id,x)} onCancelNavigate={()=>{pendingInteraction.current=null;setFollowId(null);}} zoom={zoom} target={target} blocked={focusOpen||!!modal||!!captureSources||room.status!=='connected'} onMove={onMove} onInteract={f=>requestInteraction(f.id)} onNearby={setNearby} onChat={writeMessage}/>}
      <button className="room-pin" onClick={()=>showPanel('spaces')} title="Explore spaces">
        <i data-room={currentZone?.id}><RoomIcon id={currentZone?.id}/></i><span>{currentZone?.name||'The Walkway'}</span><ChevronDown size={15}/>
      </button>
      {followId&&<button className="follow-chip" onClick={()=>follow(null)}><Navigation size={14}/>{room.players.find(p=>p.id===followId)?`Following ${room.players.find(p=>p.id===followId)?.name}`:'Teammate left · stop following'}<X size={13}/></button>}{me?.availability!=='available'&&<span className="focus-chip">{me?.availability==='focus'?'🌙 In the flow · conversations paused':'🍃 Be right back · conversations paused'}</span>}
      <RoomActivities zoneId={currentZone?.id} onRequest={requestInteraction}/>
      <CampusMiniMap players={room.players} id={room.id} onNavigate={walkTo}/>
      <div className="zoom-controls"><button aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(1,z-.35))}><Minus size={16}/></button><span>{Math.round(zoom*100)}%</span><button aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(5,z+.35))}><Plus size={16}/></button><button aria-label="Fit campus" onClick={()=>setZoom(1)}><Maximize2 size={15}/></button></div>
      {nearby&&<button className="interaction-prompt" onClick={()=>{requestInteraction(nearby.id);}}><kbd>E</kbd>{me?.seatId===nearby.id?'Stand up':nearby.label}<ArrowRight size={14}/></button>}
      {room.presentation&&currentZone?.id===(room.presentation.zoneId||'stage')&&presentationOpen&&<div className="stage-presentation"><div className="stage-presentation-top"><span><Radio size={13}/> LIVE PRESENTATION</span><button className="icon-btn" aria-label="Minimize presentation" onClick={()=>setPresentationOpen(false)}><Minus size={17}/></button></div><PresentationView assetToken={room.assetToken} key={room.presentation.url||room.presentation.ownerId} source={room.presentation} stream={presentationStream} mine={room.presentation.ownerId===room.id} onPage={page=>room.send({type:'slide',page})}/><div className="presentation-actions"><button onClick={()=>{setQuestion(true);writeMessage();}}>Ask a question</button><button onClick={()=>navigate((zones.find(z=>z.id===room.presentation?.zoneId)||zones[0]).entry.x,(zones.find(z=>z.id===room.presentation?.zoneId)||zones[0]).y+680+65)}>Leave presentation area</button>{room.presentation.ownerId===room.id&&<button className="danger" onClick={stopPresentation}>Stop presenting</button>}</div></div>}
      {room.presentation&&(!presentationOpen||currentZone?.id!==(room.presentation.zoneId||'stage'))&&<button className="live-presentation-chip" onClick={()=>{const point=presentationPoint(room.presentation!.zoneId||'stage');navigate(point.x,point.y);setPresentationOpen(true);}}><Radio size={14}/>{room.presentation.ownerName} is presenting <ArrowRight size={14}/></button>}
      <div className="video-strip">{media.localCamera&&<div className="video-tile"><MediaView stream={media.localCamera} muted/><span>You</span></div>}{nearPeople.filter(p=>p.camera).map(p=>{const stream=media.remotes.find(r=>r.id===p.id)?.camera;return stream?<div key={p.id} className="video-tile"><MediaView stream={stream} muted/><span>{p.name}</span></div>:null;})}</div></div><div className="world-bottomline">
        <span><Headphones size={15}/>{nearPeople.length ? `${nearPeople.length} in range` : currentZone?.audio==='room' ? 'Room audio' : 'Proximity audio'}</span>
        <div className="world-controls-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or click to walk</div>
        <span><span className="connection-dot"/>{room.status==='connected'?'Connected':'Connection lost'}</span>
      </div></main>
    <WorkspacePanel hidden={compact} onClose={()=>setCompact(true)} room={room} selectedConversation={conversation} onConversation={setConversation} panel={panel} setPanel={setPanel} zoneId={currentZone?.id} question={question} setQuestion={setQuestion} chatInput={chatInput} onNavigate={walkTo} onInvite={copyInvite} followId={followId} onFollow={id=>{follow(id);if(id&&usesOverlayPanel())setCompact(true);}}/></div>
    <footer className="meeting-controls">
      <div className="self-summary"><button className="self-avatar" aria-label="Edit your avatar" onClick={()=>setModal('avatar')}><AvatarPreview avatar={avatar} size={58} portrait/></button><div><strong>{avatar.name}</strong><button className="presence-button" aria-label="Set availability" aria-expanded={presenceOpen} onClick={()=>{setPresenceOpen(!presenceOpen);setStatusDraft(me?.statusText||'');}}><span className={`presence-dot ${me?.availability||'available'}`}/>{availabilityLabels[me?.availability||'available']}<ChevronDown size={12}/></button></div>{presenceOpen&&<div className="presence-menu"><span className="eyebrow">SET YOUR VIBE</span>{(['available','focus','away'] as const).map(status=><button key={status} className={me?.availability===status?'selected':''} onClick={()=>{room.send({type:'status',availability:status});setPresenceOpen(false);}}><span>{status==='available'?'☀️':status==='focus'?'🌙':'🍃'}</span><div><strong>{availabilityLabels[status]}</strong><small>{status==='available'?'Open to a little company':status==='focus'?'Pause nearby audio and camera':'Taking a little time away'}</small></div>{me?.availability===status&&<Check size={15}/>}</button>)}<form onSubmit={e=>{e.preventDefault();room.send({type:'status',statusText:statusDraft});setPresenceOpen(false);}}><input aria-label="Your status message" maxLength={60} value={statusDraft} onChange={e=>setStatusDraft(e.target.value)} placeholder="What are you working on?"/><button aria-label="Save your status"><Check size={16}/></button></form></div>}</div>
      <div className="control-cluster" role="group" aria-label="Meeting controls">
        <button className={`meeting-control ${media.mic?'enabled':''}`} aria-label="Microphone" onClick={media.toggleMic} aria-pressed={media.mic}>{media.mic?<Mic size={20}/>:<MicOff size={20}/>}<span>{media.mic?'Mic on':'Mic off'}</span></button>
        <button className={`meeting-control ${media.camera?'enabled':''}`} aria-label="Camera" onClick={media.toggleCamera} aria-pressed={media.camera}>{media.camera?<Camera size={20}/>:<CameraOff size={20}/>}<span>{media.camera?'Cam on':'Cam off'}</span></button>
        <button className={`meeting-control ${deafened?'muted':''}`} aria-label="Mute incoming sound" onClick={()=>setDeafened(!deafened)} aria-pressed={deafened}>{deafened?<VolumeX size={20}/>:<Volume2 size={20}/>}<span>{deafened?'Sound off':'Sound on'}</span></button>
        <span className="control-divider"/>
        <button className={`meeting-control hand-control ${me?.hand?'enabled':''}`} onClick={()=>room.send({type:'status',hand:!me?.hand})} aria-label={me?.hand?'Lower hand':'Raise hand'} aria-pressed={!!me?.hand}><Hand size={20}/><span>{me?.hand?'Lower':'Raise'}<span className="hand-label"> hand</span></span></button>
        <div className="reaction-wrap">
          <button className="meeting-control react-control" aria-label="React" aria-expanded={reactions} onClick={()=>setReactions(!reactions)}><Smile size={20}/><span>React</span></button>
          {reactions&&<ReactionPicker onClose={()=>setReactions(false)} onSelect={emoji=>{room.send({type:'status',reaction:emoji});setReactions(false);}}/>}
        </div>
        <span className="control-divider"/>
        <button aria-label="Present" className="meeting-control present-control" onClick={()=>requestInteraction(fixtures.find(f=>f.zoneId===currentZone?.id&&f.type==='screen')?.id||'stage-screen')}><MonitorUp size={20}/><span>Present</span></button>
      </div>
      <button className="leave-button" aria-label="Leave workplace" onClick={leave}><DoorOpen size={16}/> Leave</button>
    </footer>
    {media.remotes.filter(r=>room.players.some(p=>p.id===r.id)).map(remote=><MediaView key={remote.id} stream={remote.audio} audio muted={deafened||!nearPeople.some(p=>p.id===remote.id)}/>)}
    {(notice||room.error)&&<div className="toast" role="status"><span>{notice||room.error}</span><button aria-label="Dismiss notification" onClick={()=>{setNotice('');room.setError('');}}><X size={15}/></button></div>}
    {captureSources&&<Dialog title="Choose what to share." onClose={()=>setCaptureSources(null)} wide><div className="capture-grid">{captureSources.map(source=><button key={source.id} onClick={async()=>{try{await window.electronAPI!.selectScreenSource(source.id);setCaptureSources(null);await shareScreen();}catch{setNotice('That window is no longer available. Choose another source.');}}}><img src={source.thumbnail} alt=""/><strong>{source.name}</strong></button>)}</div>{!captureSources.length&&<p>No windows are available. Check your screen recording permissions.</p>}</Dialog>}
    {modal==='finder' && <CampusFinder players={room.players} id={room.id} onNavigate={walkTo}
      onMessage={id=>{ setQuestion(false); setConversation(`dm:${id}`); writeMessage(); }}
      onClose={()=>setModal(null)}/>}
    <FocusSession open={focusOpen} onOpen={()=>setFocusOpen(true)} onClose={()=>setFocusOpen(false)} me={me} send={room.send}/>
    {modal==='arcade'&&<BreakGame onClose={()=>setModal(null)}/>}
    {modal==='books'&&<ResourceLibrary room={room} shelfId={selectedShelf} onClose={()=>setModal(null)}/>}
    {modal==='moments'&&<Dialog title="Team moments." onClose={()=>setModal(null)}><p className="dialog-description">The latest ideas from your campus chat.</p><div className="reading-cards">{room.messages.slice(-5).reverse().map(message=><article key={message.id}><span>{message.name} · {message.kind==='question'?'QUESTION':'SHARED IDEA'}</span><p>{message.text}</p></article>)}{!room.messages.length&&<p>No moments yet. Say hello in chat to start the conversation.</p>}</div></Dialog>}
    {modal==='board'&&<Whiteboard title={`${zones.find(z=>z.id===fixtures.find(f=>f.id===selectedBoard)?.zoneId)?.name} · shared whiteboard`} strokes={room.boards[selectedBoard]||[]} onStroke={stroke=>room.send({type:'stroke',boardId:selectedBoard,stroke})} onClear={()=>room.send({type:'clear-board',boardId:selectedBoard})} onClose={()=>setModal(null)}/ >}
    {modal==='present'&&<Dialog title="Your ideas, center stage." onClose={()=>setModal(null)}><p className="dialog-description">Share with everyone in {zones.find(z=>z.id===presentationZone)?.name}. They can follow your slides, raise a hand, and ask questions.</p>{room.presentation&&room.presentation.ownerId!==room.id?<div className="panel-note"><MonitorUp size={22}/><p>{room.presentation.ownerName} is presenting. Join them in their presentation room or wait for their presentation to finish.</p></div>:<><div className="presentation-options"><button disabled={uploading} onClick={()=>fileInput.current?.click()}><span><FileUp size={24}/></span><div><strong>{uploading?'Preparing presentation…':'Present a file'}</strong><small>PDF, PowerPoint (.pptx), or image</small></div><ArrowRight size={17}/></button><button disabled={uploading||media.sharing} onClick={chooseScreen}><span><MonitorUp size={24}/></span><div><strong>Share your screen</strong><small>A window, display, or PowerPoint app</small></div><ArrowRight size={17}/></button></div><input type="file" ref={fileInput} hidden accept=".pdf,.pptx,.png,.jpg,.jpeg,.webp" onChange={e=>{void upload(e.target.files?.[0]);e.target.value='';}}/>{room.presentation&&<button className="stop-presenting" onClick={()=>{stopPresentation();setModal(null);}}>Stop current presentation</button>}<p className="dialog-note">Up to 20 MB. PowerPoint previews support text, images, and basic shapes. Use screen sharing for animations or exact formatting.</p></>}</Dialog>}
    {modal==='profile'&&<ProfileDialog auth={auth} onClose={()=>setModal(null)} onSave={async details=>{const account=await auth.saveProfile(details);setAvatar(account.avatar);return account;}}/>}
    {modal==='help'&&<HelpDialog onClose={()=>setModal(null)}/ >}
    {modal==='avatar'&&<AvatarEditorDialog avatar={avatar} onClose={()=>setModal(null)} onSave={async next=>{try{const account=await auth.saveAvatar(next);setAvatar(account.avatar);setModal(null);setNotice('Looking good. Your look is saved to your profile.');}catch(error){setNotice(error instanceof Error?error.message:'Unable to save your look.');}}}/>}
    {modal==='settings'&&<Dialog title="Make it feel right." onClose={()=>setModal(null)}><div className="settings-list"><div><span>Campus mood<small>A little daylight or a cozy evening.</small></span><div className="theme-picker"><button className={theme==='day'?'selected':''} onClick={()=>setTheme('day')}>☀ Day</button><button className={theme==='dusk'?'selected':''} onClick={()=>setTheme('dusk')}>☾ Dusk</button></div></div><label><span>World zoom<small>Find the view that works for you.</small></span><input type="range" min="1" max="5" step=".1" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label><label><span>Mute incoming audio<small>Your microphone is controlled separately.</small></span><input type="checkbox" checked={deafened} onChange={e=>setDeafened(e.target.checked)}/></label><div><span>World seed<small>Join the same workplace with this seed.</small></span><button className="code-button" onClick={()=>{void navigator.clipboard.writeText(room.room?.worldSeed||'').then(()=>setNotice('World seed copied.')).catch(()=>setNotice('Unable to copy the world seed.'));}}>{room.room?.worldSeed?.slice(0,12)}…<Copy size={14}/></button></div><div><span>Join code or world seed<small>{room.room?.private?'Private · password required':'Public · anyone with the code can join'}</small></span><button className="code-button" onClick={copyInvite}>{room.room?.id}<Copy size={14}/></button></div></div><p className="dialog-note">Camera and microphone use your system’s default devices. Manage access in your browser or operating system.</p></Dialog>}
    {room.status==='disconnected'&&<Dialog title="Let’s get you back in." onClose={leave}><p className="dialog-description">Your connection to the room ended. Your microphone and camera will be reset when you rejoin.</p><button className="primary-button" onClick={()=>{media.stopAll();setTarget(null);setNearby(undefined);setModal(null);pendingInteraction.current=null;if(lastJoin.current)room.join({...lastJoin.current,create:false,roomId:room.room?.id||lastJoin.current.roomId});}}>Rejoin workplace <ArrowRight size={17}/></button><button className="quiet-button" onClick={leave}>Back to home</button></Dialog>}
  </div>;
}

function HelpDialog({onClose}:{onClose:()=>void}){return <Dialog title="A workplace you can wander." onClose={onClose}><div className="help-grid"><div><span><Navigation size={22}/></span><h3>Move naturally</h3><p>Use WASD or arrow keys. Click the floor or a space on the map to walk there automatically.</p></div><div><span><Headphones size={22}/></span><h3>Get a little closer</h3><p>Turn on your mic and camera. Conversations connect when you’re near someone in the same room.</p></div><div><span><PenTool size={22}/></span><h3>Make ideas happen</h3><p>Walk to a screen, whiteboard, desk, or chair. Press E to interact. Enter opens chat; Escape leaves the input.</p></div><div><span><Coffee size={22}/></span><h3>Make room for a break</h3><p>Visit the garden or grab a coffee in the Commons. Your team can find you in the people panel.</p></div></div><div className="keyboard-guide"><kbd>W A S D</kbd> Move <kbd>E</kbd> Interact <kbd>Enter</kbd> Chat</div></Dialog>;}
export default App;
