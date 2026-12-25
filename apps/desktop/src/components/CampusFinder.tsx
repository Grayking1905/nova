import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Coffee, Leaf, Lightbulb, MapPin, MessageCircle, Monitor, Navigation, Orbit, Palette, Presentation, Search, Sun, X } from 'lucide-react';
import type { Player } from '../types';
import { zones, zoneAt } from '../world/map';
import { followPoint } from '../world/follow';
import { AvatarPreview } from './AvatarPreview';
import { availabilityLabels, roomDetails } from './workspaceContent';
import './CampusFinder.css';

const icons = { stage: Presentation, studio: Palette, garden: Leaf, work: Monitor, hub: Sun, lounge: Coffee, meeting: Orbit, sprint: Lightbulb, library: BookOpen };
export function RoomIcon({ id, size = 19 }: { id?: string; size?: number }) {
  const Icon = icons[id as keyof typeof icons] || MapPin;
  return <Icon size={size} aria-hidden="true"/>;
}

type Props = {
  players: Player[];
  id: string;
  onNavigate: (x: number, y: number) => void;
  onMessage: (id: string) => void;
  onClose: () => void;
};

export function CampusFinder({ players, id, onNavigate, onMessage, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState(0);
  const term = query.trim().toLowerCase();
  const teammates = players.filter(p => p.id !== id && p.name.toLowerCase().includes(term));
  const rooms = zones.filter(z => `${z.name} ${roomDetails[z.id].description}`.toLowerCase().includes(term));
  const me = players.find(p => p.id === id);
  const here = me && zoneAt(me.x, me.y);
  const count = rooms.length + teammates.length;
  const active = Math.min(selection, count - 1);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector('input')?.focus();
    return () => node.close();
  }, []);
  useEffect(() => {
    dialog.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, term]);

  function walk(index: number) {
    const person = teammates[index - rooms.length];
    const point = rooms[index]?.entry ?? (person && followPoint(person));
    if (point) {
      onClose();
      onNavigate(point.x, point.y);
    }
  }

  return <dialog className="campus-finder" ref={dialog} aria-label="Find people and rooms"
    onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div>
      <header>
        <Search size={21}/>
        <input type="search" placeholder="Find people or rooms…" aria-label="Find people or rooms"
          value={query} onChange={event => { setSelection(0); setQuery(event.target.value); }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || !count) return;
            if (event.key === 'Enter') { event.preventDefault(); walk(active); }
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setSelection((active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count);
            }
          }}/>
        <button onClick={onClose} aria-label="Close search"><X size={18}/></button>
      </header>
      <section>
        {!!rooms.length && <><h3>Rooms</h3>
          <div className="finder-rooms">
            {rooms.map((z,i) => {
              const total = players.filter(p => zoneAt(p.x,p.y)?.id === z.id).length;
              return <button key={z.id} data-room={z.id} aria-current={i === active} onClick={()=>walk(i)}>
                <RoomIcon id={z.id} size={22}/><ArrowUpRight size={15}/>
                <strong>{z.name}</strong>
                <small>{here?.id === z.id ? 'You’re here' : total ? `${total} here` : 'Empty'}</small>
              </button>;
            })}
          </div>
        </>}
        {!!teammates.length && <h3>Teammates</h3>}
        {teammates.map((p,i) => <div className="finder-person" key={p.id}>
          <button aria-current={active === rooms.length+i} onClick={()=>walk(rooms.length+i)} aria-label={`Walk to ${p.name}`}>
            <span><AvatarPreview avatar={p} size={40} portrait still/></span>
            <div><strong>{p.name}</strong><small>{zoneAt(p.x,p.y)?.name || 'Walkway'} · {availabilityLabels[p.availability]}</small></div>
            <Navigation size={16}/>
          </button>
          <button aria-label={`Message ${p.name}`} onClick={()=>{onClose();onMessage(p.id);}}><MessageCircle size={18}/></button>
        </div>)}
        {!count && <p role="status">No matches. Try a room or teammate’s name.</p>}
      </section>
      <footer><span>↑ ↓ &nbsp; Browse</span><span>Enter &nbsp; Walk over</span><span>Esc &nbsp; Close</span></footer>
    </div>
  </dialog>;
}
