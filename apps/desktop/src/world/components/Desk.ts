import { drawComputer } from './Computer';
import { oak, gold, pink, mint, violet, sprig } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, pulse, spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, line, text } from './primitives';
import type { Fixture } from '../map';
import { drawCup as cup } from './Cup';
import { drawNotebook as notebook } from './Notebook';

export function drawDesk(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  const accent=[pink,violet,mint,gold][Number(f.id.slice(-1))%4];
  for(const px of [x+8,x+w-24]){
    rect(c,px,y+h-8,16,22,4,'#534648');
    rect(c,px,y+h+6,16,6,2,accent);
  }
  rect(c,x+11,y+h-18,53,39,4,'#916549');
  for(const dy of [1,11]){
    rect(c,x+13,y+h+dy,49,9,2,'#c6956f');
    line(c,x+31,y+h+dy+4,x+43,y+h+dy+4,'#654841',2);
  }
  oak(c,x,y,w,h-3,11);
  rect(c,x+56,y+29,116,46,7,'#575363','#fee5cd');
  drawComputer(c,x+w/2,y,Number(f.id.slice(-1)));
  rect(c,x+77,y+52,59,20,4,'#353947');
  rect(c, x + 76, y + 49, 59, 20, 4, '#eff0e6', '#879ba450');
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) rect(c, x + 81 + i * 5.5, y + 53 + row * 4, 3.5, 2.3, .5, '#a5afb1');
  rect(c, x + 146, y + 49, 13, 20, 6, '#ebeee4', '#96a5ad');
  line(c, x + 152.5, y + 52, x + 152.5, y + 58, '#9daeb0');
  notebook(c, x + 17, y + 36, accent);
  line(c, x + 44, y + 61, x + 49, y + 38, '#6c657c', 3);
  if(f.id!=='desk-8')cup(c, x + w - 23, y + 55);
  sprig(c,x+w-28,y+18,.88);
  // Screen camera and discreet desk number.
  oval(c, x + w / 2, y - 3.5, 1.5, 1.5, '#a3b1b7');
  text(c, `N / 0${f.id.slice(-1)}`, x + 20, y + 18, 10, '#44235f', 700, 'left');
}

export function animateDesk(c:Context,f:Fixture,frame:ComponentFrame) {
  const t=frame.reducedMotion?0:frame.tick*.003+f.x;
  c.save();c.globalAlpha=frame.nearby?1:.65;
  oval(c,f.x+f.w*.68,f.y+f.h*.38,1.7,1.4,mint);
  if(frame.nearby){
    c.globalAlpha=.44+.28*Math.sin(t);
    oval(c,f.x+f.w*.5,f.y+f.h*.52,37,5,'#dfebff55');
  }
  c.restore();pulse(c,f,frame,mint);shimmer(c,f,frame,pink);
}
export function poseDesk(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:spring(frame)*0};}
