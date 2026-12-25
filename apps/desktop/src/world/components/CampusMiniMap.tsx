import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Compass } from 'lucide-react';
import type { Player } from '../../types';
import { WORLD, zones, zoneAt } from '../map';
import { drawMap } from '../interiors';

export function CampusMiniMap({ players, id, onNavigate }: {
  players: Player[];
  id: string;
  onNavigate: (x: number, y: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [preview, setPreview] = useState<string>();
  const hovered = zones.find(zone => zone.id === preview);
  const me = players.find(player => player.id === id);
  const currentZone = me && zoneAt(me.x, me.y);

  useEffect(() => {
    const context = canvas.current!.getContext('2d')!;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, 400, 289);
    context.scale(400/WORLD.width,289/WORLD.height);
    drawMap(context);
  }, []);

  return <div className="campus-map" aria-label="Campus overview">
    <button className="campus-map-heading" aria-label="Campus map" aria-expanded={!collapsed}
      onClick={() => { setPreview(undefined); setCollapsed(!collapsed); }}>
      <Compass size={15}/><span>Campus</span><ChevronDown size={14}/>
    </button>
    <div hidden={collapsed} className="campus-map-surface">
      <canvas ref={canvas} width={400} height={289} aria-hidden="true"/>
      {zones.map(zone => <button
        key={zone.id}
        className={currentZone?.id === zone.id ? 'current' : ''}
        onPointerEnter={()=>setPreview(zone.id)} onPointerLeave={()=>setPreview(undefined)}
        onFocus={()=>setPreview(zone.id)} onBlur={()=>setPreview(undefined)}
        aria-label={`Walk to ${zone.name}`}
        aria-current={currentZone?.id === zone.id ? 'location' : undefined}
        style={{left:`${zone.x/WORLD.width*100}%`,top:`${zone.y/WORLD.height*100}%`,width:`${zone.w/WORLD.width*100}%`,height:`${zone.h/WORLD.height*100}%`}}
        onClick={() => onNavigate(zone.entry.x, zone.entry.y)}
      />)}
      {players.map(player => <i key={player.id} className={player.id === id ? 'me' : ''} style={{left:`${player.x/WORLD.width*100}%`,top:`${player.y/WORLD.height*100}%`}}/>)}
    </div>
    {!collapsed && hovered && <div className="map-preview">
      <strong>{hovered.name}</strong>
      <span>{players.filter(p => zoneAt(p.x, p.y)?.id === hovered.id).length} here</span>
    </div>}
  </div>;
}
