import { useEffect, useRef, useState } from 'react';
import { drawAvatar } from '../../world/draw';
import { characterPresets } from '../../world/avatarOptions';
import { advanceAvatarMotion, createAvatarMotion } from '../../world/components/AvatarMotion';
import type { Facing } from '../../world/components/AvatarMotion';

const acts = [
  ['👋', 'Say hi!'], ['💃', 'Dance break!'], ['💜', 'Love it!'],
  ['🎉', 'Let’s go!'], ['😂', 'Ha ha!'], ['☕', 'Coffee?'],
];

export function StudioGuide({ character }: { character: number }) {
  const guide = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const act = useRef(0);
  const restart = useRef(false);
  const [caption, setCaption] = useState(acts[0][1]);

  useEffect(() => {
    const button = guide.current!;
    const scene = button.parentElement!;
    const context = canvas.current!.getContext('2d')!;
    const avatar = { ...characterPresets[character], name: characterPresets[character].label };
    const motion = createAvatarMotion('guide');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, previous = 0, elapsed = 0, x = 0, target = 0, pointer: number | null = null;
    let direction: Facing = 'down';
    const track = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const bounds = button.getBoundingClientRect();
      pointer = (event.clientX - bounds.left) / bounds.width - .5;
      scene.style.setProperty('--pan', ((event.clientX / window.innerWidth - .5) * -1.6) + '%');
    };
    const reset = () => {
      pointer = null;
      scene.style.setProperty('--pan','0%');
    };

    function draw(time: number) {
      const dt = Math.min(time - previous, 50);
      previous = time;
      if (restart.current) {
        restart.current = false;
        elapsed = 0;
        target = x;
      }
      if (!reduced.matches) elapsed += dt;
      // Walk between reactions, then turn to face the visitor.
      if (elapsed > 2850 && target === x) target = x < 0 ? 40 : -64;
      const walking = !reduced.matches && target !== x;
      if (walking) {
        const dx = target - x;
        direction = dx > 0 ? 'right' : 'left';
        x += Math.sign(dx) * Math.min(Math.abs(dx), dt * .11);
        if (x === target) {
          elapsed = 0;
          act.current = (act.current + 1) % acts.length;
          setCaption(acts[act.current][1]);
        }
      } else {
        const look = pointer ?? 0;
        direction = Math.abs(look) < .28 ? 'down' : look < 0 ? 'left' : 'right';
      }
      // Canvas space is 150 avatar units wide. Match the step length to the
      // actual on-screen displacement at every responsive size.
      button.style.setProperty('--walk', (reduced.matches ? 0 : x / 1.5) + '%');
      const pose = advanceAvatarMotion(motion, {
        x: x*.55, y: 0, moving: walking, seated: false, direction,
        reaction: acts[act.current][0], reactionAge: elapsed,
      }, time, reduced.matches);
      context.resetTransform();
      context.clearRect(0, 0, 450, 450);
      context.translate(225, 385);
      context.scale(3, 3);
      drawAvatar(context, avatar, 0, 0, { pose, tick: time, reducedMotion: reduced.matches });
      frame = requestAnimationFrame(draw);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visibility.observe(scene);
    scene.addEventListener('pointermove', track);
    scene.addEventListener('pointerleave', reset);
    return () => {
      visibility.disconnect();
      cancelAnimationFrame(frame);
      scene.removeEventListener('pointermove', track);
      scene.removeEventListener('pointerleave', reset);
    };
  }, [character]);

  return <button ref={guide} className="nv-guide" aria-label={`Play next reaction for ${characterPresets[character].label}`} onClick={() => {
    act.current = (act.current + 1) % acts.length;
    setCaption(acts[act.current][1]);
    restart.current = true;
  }}>
    <span key={caption}>{caption}</span>
    <canvas width="450" height="450" ref={canvas} aria-hidden="true"/>
  </button>;
}
