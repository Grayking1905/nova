import type { Fixture } from '../map';
import type { Context } from './primitives';
import type { ComponentFrame } from './animation';
import { surface, rect, oval, text, line } from './primitives';
import { shimmer, spring } from './animation';
export function drawArcade(c:Context,f:Fixture) {
  surface(c,f.x+4,f.y+30,f.w-8,f.h-30,9,'#635172','#6c5379');
  surface(c,f.x,f.y,f.w,60,8,'#897498','#695c73');
  rect(c,f.x+10,f.y+10,f.w-20,37,5,'#2d354c');
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    if(i===4&&j===2)continue;
    rect(c,f.x+14+i*11,f.y+14+j*6,9,4,1,['#e7b567','#e6a2a5','#9ac6b1'][j]);
  }
  line(c,f.x+18,f.y+43,f.x+40,f.y+14,'#ffffff15',8);
  text(c,'PLAY / PAUSE',f.x+f.w/2,f.y+56,7,'#f9e6ef',700);
  rect(c,f.x+6,f.y+64,f.w-12,25,5,'#e6a2a5');
  line(c,f.x+25,f.y+78,f.x+25,f.y+66,'#756181',3);oval(c,f.x+25,f.y+66,6,6,'#e0b4bb');
  oval(c,f.x+60,f.y+75,5,5,'#e6d29b');oval(c,f.x+72,f.y+80,5,5,'#9cbdab');
  rect(c,f.x+f.w/2-12,f.y+99,24,4,2,'#5a4468');
}
export function animateArcade(c:Context,f:Fixture,frame:ComponentFrame){const t=frame.reducedMotion?0:frame.tick/540;
  rect(c,f.x+37+Math.sin(t)*23,f.y+43,18,2,1,'#faf3da');
  oval(c,f.x+46+Math.sin(t)*27,f.y+40+Math.cos(t*3)*3-3,3,3,'#e7b567');
  shimmer(c,f,frame,'#e9d2a0');if(frame.active)rect(c,f.x+10,f.y+10,f.w-20,37,5,`rgba(209,176,242,${Math.sin(frame.progress*Math.PI)*.35})`);}
export function poseArcade(frame:ComponentFrame){return {y:spring(frame)*-4};}
