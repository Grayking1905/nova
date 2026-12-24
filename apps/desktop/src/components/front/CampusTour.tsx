import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MousePointer2, Plus, Shuffle } from 'lucide-react';
import { drawAvatar, drawMap } from '../../world/draw';
import { characterPresets } from '../../world/avatarOptions';
import { advanceAvatarMotion, createAvatarMotion, walkSpeed } from '../../world/components/AvatarMotion';
import type { Facing } from '../../world/components/AvatarMotion';
import { tourRooms, tourRoute } from './tourRooms';
import type { Pin, Point } from './tourRooms';

type Room = typeof tourRooms[number];
const width = 1092, height = 712, border = 16;

function PlayableRoom({ room, character }: { room: Room; character: number }) {
  const { zone, pins } = room;
  const floor = useRef<HTMLCanvasElement>(null);
  const player = useRef<HTMLCanvasElement>(null);
  const visitor = useRef({ ...zone.entry });
  const route = useRef<Point[]>([]);
  const active = useRef<Pin | undefined>(undefined);
  const [selected, setSelected] = useState<Pin>();
  const [arrived, setArrived] = useState(false);
  const left = zone.x - border, top = zone.y - border;

  useEffect(() => {
    const c = floor.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, -left, -top);
    drawMap(c);
  }, [left, top]);

  useEffect(() => {
    const ctx = player.current!.getContext('2d')!;
    const avatar = { ...characterPresets[character], name: characterPresets[character].label };
    const position = visitor.current;
    const motion = createAvatarMotion('visitor', position.x, position.y);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let last = 0, frame = 0, gestureStart = 0;
    let direction: Facing = 'down';
    function update(time: number) {
      const dt = Math.min(50, time - last);
      last = time;
      const path = route.current;
      if (path.length) {
        const next = path[0];
        const dx = next.x - position.x, dy = next.y - position.y;
        const distance = Math.hypot(dx, dy);
        direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        const step = dt * walkSpeed / 1000;
        if (reduced.matches) {
          Object.assign(position, path[path.length - 1]);
          path.length = 0;
        } else if (distance <= step) {
          Object.assign(position, next);
          path.shift();
        } else {
          position.x += dx / distance * step;
          position.y += dy / distance * step;
        }
        if (!path.length) {
          gestureStart = time;
          direction = 'down';
          setArrived(true);
        }
      }
      const pose = advanceAvatarMotion(motion, {
        ...position, direction, moving: !!path.length, seated: false,
        reaction: path.length ? undefined : active.current?.reaction,
        reactionAge: time - gestureStart,
      }, time, reduced.matches);
      ctx.resetTransform();
      ctx.clearRect(0, 0, width, height);
      ctx.translate(-left, -top);
      drawAvatar(ctx, avatar, position.x, position.y, { pose, tick: time, selected: true, reducedMotion: reduced.matches });
      frame = requestAnimationFrame(update);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(update);
    });
    observer.observe(player.current!);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [character, left, top]);

  function walk(goal: Point, pin?: Pin) {
    const path = tourRoute(zone, visitor.current, goal, pin);
    if (!path.length) return;
    route.current = path;
    active.current = pin;
    setSelected(pin);
    setArrived(false);
  }

  return <div className="nv-scene">
    <div className="nv-map">
      <canvas ref={floor} width={width} height={height} aria-hidden="true"/>
      <canvas ref={player} width={width} height={height} tabIndex={0} aria-label={zone.name + ' preview. Click or use arrow keys to walk.'}
        onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          walk({ x: left + (event.clientX - rect.left) * width / rect.width, y: top + (event.clientY - rect.top) * height / rect.height });
        }}
        onKeyDown={event => {
          const offsets: Record<string, number[]> = { ArrowLeft: [-75,0], ArrowRight: [75,0], ArrowUp: [0,-75], ArrowDown: [0,75] };
          const offset = offsets[event.key];
          if (!offset) return;
          event.preventDefault();
          walk({ x: visitor.current.x + offset[0], y: visitor.current.y + offset[1] });
        }}/>
      {pins.map(pin => {
        const f = pin.fixture;
        return <button key={f.id} className="nv-pin" style={{
          left: (f.x + f.w / 2 - left) / width * 100 + '%',
          top: (f.y + f.h / 2 - top) / height * 100 + '%',
        }} aria-label={pin.label} title={pin.label} aria-pressed={pin === selected} onClick={() => walk(f, pin)}>
          <Plus size={18} strokeWidth={3}/>
        </button>;
      })}
    </div>
    <div className="nv-instruction" role="status">
      <MousePointer2 size={18} fill="currentColor"/>
      {selected ? <span><strong>{selected.label}</strong> {arrived ? selected.note : 'Walking over…'}</span> :
        <span>Click to move {characterPresets[character].label} or use the arrow keys. Select a <b>+</b> to try a spot.</span>}
    </div>
  </div>;
}

type Props = { character: number; changeCharacter: () => void };

export function CampusTour({ character, changeCharacter }: Props) {
  const [index, setIndex] = useState(0);
  const room = tourRooms[index];
  function step(direction: number) {
    setIndex(current => (current + direction + tourRooms.length) % tourRooms.length);
  }

  return <section id="tour" className="nv-tour">
    <div className="nv-tour-head">
      <h2>Explore Nova<span>.</span></h2>
      <button onClick={changeCharacter}><Shuffle size={17}/> Switch avatar</button>
    </div>
    <div className="nv-tour-grid">
      <PlayableRoom key={room.zone.id} room={room} character={character}/>
      <div className="nv-description">
        <div className="nv-step">
          <button aria-label="Previous room" onClick={() => step(-1)}><ArrowLeft/></button>
          <span>0{index+1} / 09</span>
          <button aria-label="Next room" onClick={() => step(1)}><ArrowRight/></button>
        </div>
        <div key={room.zone.id} className="nv-blurb" aria-live="polite">
          <small>{room.zone.name}</small><h3>{room.title}</h3><p>{room.detail}</p>
        </div>
        <div className="nv-rooms" role="group" aria-label="Jump to a room">
          {tourRooms.map(({ zone }, i) => <button key={zone.id} aria-pressed={i === index}
            onClick={() => setIndex(i)}>{zone.name}</button>)}
        </div>
      </div>
    </div>
  </section>;
}
