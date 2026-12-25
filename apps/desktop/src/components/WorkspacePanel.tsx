import { Fragment, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { ArrowRight, CalendarDays, UserPlus, Hand, LayoutGrid, Globe2, MapPin, MessageCircle, Mic, MicOff, Navigation, Reply, Search, Send, Smile, Users, X } from 'lucide-react';
import type { useRoom } from '../hooks/useRoom';
import type { ChatMessage } from '../types';
import { reactions } from '../world/reactions';
import { zones, zoneAt } from '../world/map';
import { followPoint } from '../world/follow';
import { UserPhoto } from './auth/UserPhoto';
import { AvatarPreview } from './AvatarPreview';
import { CampusAgenda } from './CampusAgenda';
import { RoomIllustration } from './RoomIllustration';
import { availabilityLabels, roomDetails } from './workspaceContent';

export type Panel = 'chat' | 'people' | 'spaces' | 'agenda';
type Props = { onClose: () => void; hidden: boolean; room: ReturnType<typeof useRoom>; panel: Panel; setPanel: (panel: Panel) => void; selectedConversation: string; onConversation: (conversation: string) => void; zoneId?: string; question: boolean; setQuestion: (question: boolean) => void; chatInput: RefObject<HTMLInputElement | null>; onNavigate: (x: number, y: number) => void; onInvite: () => void; followId: string | null; onFollow: (id: string | null) => void };

const sections = {
  people: { title: 'People', icon: Users },
  chat: { title: 'Chat', icon: MessageCircle },
  spaces: { title: 'Explore', icon: LayoutGrid },
  agenda: { title: 'Agenda', icon: CalendarDays }
};
export function WorkspacePanel({ onClose, hidden, room, panel, setPanel, selectedConversation, onConversation, zoneId, question, setQuestion, chatInput, onNavigate, onInvite, followId, onFollow }: Props) {
  const [drafts, setDrafts] = useState<Record<string,string>>({}), [filters, setFilters] = useState<Partial<Record<Panel,string>>>({}), [reply, setReply] = useState<ChatMessage | null>(null);
  const [localOnly, setLocalOnly] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const emojiMenu = useRef<HTMLDivElement>(null);
  const emojiButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!emojiOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (!emojiMenu.current?.contains(event.target as Node) && !emojiButton.current?.contains(event.target as Node)) setEmojiOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setEmojiOpen(false); emojiButton.current?.focus(); }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [emojiOpen]);
  const { title, icon: Icon } = sections[panel];
  const self = room.players.find(player => player.id === room.id);
  const conversation = (question || (selectedConversation === 'room' && !zoneId)) ? (zoneId ? 'room' : 'campus') : selectedConversation;
  const end = useRef<HTMLDivElement>(null);
  const dmId = conversation.startsWith('dm:') ? conversation.slice(3) : undefined;
  const peer = room.players.find(p => p.id === dmId);
  const channelZone = conversation === 'room' ? zoneId : undefined;
  const visible = room.messages.filter(message => dmId ? !!message.recipientId && (message.playerId === room.id && message.recipientId === dmId || message.playerId === dmId && message.recipientId === room.id) : !message.recipientId && message.zoneId === channelZone);
  const draftKey = `${conversation}:${channelZone || ''}:${question ? 'question' : 'message'}`;
  const draft = drafts[draftKey] || '';
  const setDraft = (text: string) => setDrafts({ ...drafts, [draftKey]: text });
  const insertEmoji = (emoji: string) => {
    const input = chatInput.current;
    if (!input) return;
    const start = input.selectionStart ?? draft.length;
    const end = input.selectionEnd ?? start;
    const text = draft.slice(0, start) + emoji + draft.slice(end);
    if (text.length > input.maxLength) return;
    setDraft(text);
    setEmojiOpen(false);
    input.focus();
    requestAnimationFrame(() => input.setSelectionRange(start + emoji.length, start + emoji.length));
  };
  const goConversation = (next: string) => { onConversation(next); setReply(null); setQuestion(false); };
  const validReply = reply && !question && (dmId ? !!reply.recipientId && [reply.playerId, reply.recipientId].every(id => id === room.id || id === dmId) : !reply.recipientId && reply.zoneId === channelZone) ? reply : null;
  const latestId = visible.at(-1)?.id;
  useEffect(() => {
    if (panel === 'chat' && !hidden) end.current?.scrollIntoView({ block: 'nearest' });
  }, [latestId, panel, hidden, conversation, channelZone]);
  const channelName = dmId ? peer?.name || 'Direct message' : channelZone ? zones.find(z => z.id === channelZone)?.name : 'Campus';
  const day = (time: number) => new Date(time).toDateString();
  const search = filters[panel] || '';
  const setSearch = (text: string) => setFilters({ ...filters, [panel]: text });
  const inRoom = zoneId ? room.players.filter(player => zoneAt(player.x, player.y)?.id === zoneId) : [];
  const filteredByRoom = localOnly && !!zoneId;
  const people = (filteredByRoom ? inRoom : room.players).filter(player => `${player.name} ${player.statusText} ${zoneAt(player.x, player.y)?.name}`.toLowerCase().includes(search.toLowerCase()));
  const spaces = zones.filter(z => `${z.name} ${roomDetails[z.id].description}`.toLowerCase().includes(search.toLowerCase()));
  return <aside aria-label={title} className="communication-panel">
    <header className={`panel-title ${panel}`} key={panel}>
      <span><Icon size={20}/></span><h2>{title}</h2><i aria-hidden="true">✳</i>
      {panel === 'people' && <b>{room.players.length}</b>}
      {panel === 'spaces' && <b>{zones.length}</b>}
      <button aria-label={`Close ${title}`} onClick={onClose}><X size={18}/></button>
    </header>
    {panel === 'chat' ? <>
      {dmId ? <div className="dm-heading">
        <button className="small-button" onClick={() => goConversation('campus')}>← Campus</button>
        <strong>{channelName}</strong><span className={`presence-dot ${peer?.availability || 'away'}`} />
      </div> : <div className="panel-switch">
        <button className={conversation === 'campus' ? 'selected' : ''} aria-pressed={conversation === 'campus'} onClick={() => goConversation('campus')}><Globe2 size={15}/> Campus</button>
        <button className={conversation === 'room' ? 'selected' : ''} aria-pressed={conversation === 'room'} disabled={!zoneId} onClick={() => goConversation('room')}><MapPin size={15}/> This room</button>
      </div>}
      <div key="messages" className="messages" role="log" aria-label={`${channelName} messages`}>
        {!visible.length && <div className="chat-welcome">
          <div aria-hidden="true">{self && <AvatarPreview avatar={self} mode="wave" size={142}/>}</div>
          <h3>{dmId ? 'Say hello!' : 'Start the chat'}</h3>
          <p>{dmId ? (peer ? `Only you and ${peer.name} can see this chat.` : 'This teammate has left.') : channelZone ? `Chat with your team in ${channelName}.` : 'Send a message to everyone on campus.'}</p>
          {(!dmId || peer) && !question && !draft && <section aria-label="Conversation starters">
            {['Hey! 👋', 'Coffee break? ☕'].map(text => <button key={text} onClick={()=>{setDraft(text);chatInput.current?.focus();}}>{text}</button>)}
          </section>}
        </div>}
        {visible.map((message,index) => {
          const own = message.playerId === room.id;
          const author = room.players.find(player => player.id === message.playerId);
          const newDay = !index || day(visible[index-1].time) !== day(message.time);
          return <Fragment key={message.id}>
            {newDay && <div className="chat-date">{new Date(message.time).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</div>}
            <article className={`message ${own ? 'own' : ''}`}>
              {!own && <span className="message-avatar" aria-hidden="true">
                {author?.photoUrl ? <UserPhoto name={author.name} url={author.photoUrl}/> : author ? <AvatarPreview avatar={author} size={42} portrait still/> : message.name.slice(0,1)}
              </span>}
              <div><header><strong>{own ? 'You' : message.name}</strong><time>{new Date(message.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></header>
          {message.replyTo && <div className="reply-context"><Reply size={12} />{visible.find(m => m.id === message.replyTo)?.text || 'Earlier message'}</div>}{message.kind === 'question' && <span className="question-tag">QUESTION</span>}<p>{message.text}</p><button className="message-reply" aria-label={`Reply to ${message.name}`} onClick={() => { setReply(message); chatInput.current?.focus(); }}><Reply size={12} /> Reply</button></div></article>
          </Fragment>;
        })}<div ref={end} />
      </div>
      <form className="chat-compose" onSubmit={e => { e.preventDefault(); setEmojiOpen(false); if (!draft.trim() || room.status !== 'connected' || dmId && !peer) return; room.send({ type: 'chat', text: draft, kind: question ? 'question' : 'message', ...(dmId ? { recipientId: dmId } : channelZone ? { zoneId: channelZone } : {}), ...(validReply ? { replyTo: validReply.id } : {}) }); setDraft(''); setReply(null); setQuestion(false); }}>
        {validReply && <div className="question-mode"><span><Reply size={12} /> Reply to {validReply.name}</span><button type="button" onClick={() => setReply(null)} aria-label="Cancel reply"><X size={13} /></button></div>}
        {question && <div className="question-mode">Asking a question<button type="button" onClick={() => setQuestion(false)} aria-label="Cancel question"><X size={13} /></button></div>}
        {emojiOpen && <div ref={emojiMenu} className="chat-emoji" role="group" aria-label="Insert emoji">
          {reactions.map(({emoji,label}) => <button type="button" key={emoji} title={label}
            aria-label={`Insert ${label}`} onClick={()=>insertEmoji(emoji)}>{emoji}</button>)}
        </div>}
        <div className="compose-input">
          <input ref={chatInput} value={draft} maxLength={1200} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') e.currentTarget.blur(); }} disabled={!!dmId && !peer} placeholder={question ? 'Ask the presenter…' : dmId && !peer ? 'Teammate left' : `Message ${channelName}…`} aria-label="Message your team" />
          <button ref={emojiButton} type="button" className="emoji-trigger" aria-label="Choose emoji" aria-expanded={emojiOpen}
            disabled={!!dmId && !peer} onClick={()=>setEmojiOpen(!emojiOpen)}><Smile size={19}/></button>
          <button disabled={!draft.trim() || room.status !== 'connected' || !!dmId && !peer} aria-label="Send message"><Send size={17} /></button></div><span>{dmId ? 'Only you and this teammate can see these messages' : channelZone ? `Chatting in ${channelName}` : 'Visible to everyone on campus'}</span>
      </form>
    </> : panel === 'people' ? <>
      <label className="panel-search"><Search size={16} /><input placeholder="Find a teammate…" aria-label="Find a teammate" value={search} onChange={e => setSearch(e.target.value)} /></label>
      <div className="people-filter">
        <button aria-pressed={!filteredByRoom} onClick={()=>setLocalOnly(false)}>Everyone</button>
        <button disabled={!zoneId} aria-pressed={filteredByRoom} onClick={()=>setLocalOnly(true)}><MapPin size={13}/> This room <b>{inRoom.length}</b></button>
      </div>
      <div key="people" className="people-list panel-scroll">
        {people.map(player => <article className="person-card" key={player.id} data-self={player.id === room.id}>
          <div className="person-row">
            <span className="person-avatar">{player.photoUrl?<UserPhoto name={player.name} url={player.photoUrl}/>:<AvatarPreview avatar={player} size={51} portrait still />}<i className={`presence-dot ${player.availability || 'available'}`} /></span>
            <div><strong>{player.name}{player.id === room.id ? ' (you)' : ''}</strong><small>{player.statusText || availabilityLabels[player.availability || 'available']}</small><span><MapPin size={12}/> {zoneAt(player.x, player.y)?.name || 'On the walkway'}</span></div>
            {player.hand ? <Hand size={15} className="raised" /> : player.mic ? <Mic size={14} /> : <MicOff size={14} />}
          </div>
          {player.id !== room.id && <div className="person-actions">
            <button onClick={() => { const point = followPoint(player); onNavigate(point.x, point.y); }}><Navigation size={13} /> Walk over</button>
            <button aria-label={`Follow ${player.name}`} onClick={() => onFollow(followId === player.id ? null : player.id)} aria-pressed={followId === player.id}>{followId === player.id ? 'Following ✓' : 'Follow'}</button>
            <button onClick={() => { goConversation(`dm:${player.id}`); setPanel('chat'); requestAnimationFrame(() => chatInput.current?.focus()); }} aria-label={`Message ${player.name}`}><MessageCircle size={14} /></button>
          </div>}
        </article>)}
        {!people.length && <p className="empty-search">No teammates found. Try another name.</p>}
      </div>
      <button className="panel-invite" onClick={onInvite}><UserPlus size={17} /> Invite teammates</button>
    </> : panel === 'spaces' ? <>
      <label className="panel-search"><Search size={16} /><input placeholder="Find a space…" aria-label="Find a space" value={search} onChange={e => setSearch(e.target.value)} /></label>
      <div key="spaces" className="spaces-list panel-scroll">{spaces.map(z => { const count = room.players.filter(p => zoneAt(p.x, p.y)?.id === z.id).length; return <button className={`space-card ${zoneId === z.id ? 'current' : ''}`} key={z.id} onClick={() => onNavigate(z.entry.x, z.entry.y)} style={{ '--room-color': z.color, '--room-accent': z.accent } as React.CSSProperties}><div className="space-picture"><RoomIllustration zoneId={z.id} />{zoneId === z.id && <span className="you-are-here">YOU’RE HERE</span>}</div><div className="space-info"><span><strong>{roomDetails[z.id].emoji} {z.name}</strong><small>{roomDetails[z.id].description}</small></span><ArrowRight size={17} /></div><div className="space-meta"><span>{count ? `${count} here` : 'Ready for you'} · {z.capacity} seats</span><span>{z.audio === 'room' ? 'Room audio' : 'Proximity audio'}</span></div></button>; })}{!spaces.length && <p className="empty-search">No matching spaces.</p>}</div>
    </> : <CampusAgenda events={room.events} notes={room.notes} id={room.id} zoneId={zoneId} send={room.send} onNavigate={onNavigate} />}
  </aside>;
}
