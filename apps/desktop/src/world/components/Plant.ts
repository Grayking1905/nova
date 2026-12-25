import { gold, pink, star, palette, gradient } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, spring } from './animation';
import type { Context } from './primitives';
import { oval, line, rect } from './primitives';
import type { Fixture } from '../map';

export function drawPlant(c: Context, f: Fixture) {
  const x = f.x + f.w / 2, y = f.y + f.h / 2;
  oval(c, x + 8, y + 24, 27, 12, '#233c3d25');
  const tall=f.id.endsWith('0')||f.id.endsWith('3');
  const {seam}=palette(f.zoneId);
  oval(c,x,y+24,19,8,seam);
  rect(c,x-18,y+5,36,21,7,gradient(c,y+5,21,'#885953','#d69672','#bd765b'));
  for(let i=-2;i<=2;i++)line(c,x+i*6,y+12,x+i*5,y+24,'#ffe4be66',2);
  oval(c,x,y+7,21,10,'#ffe1b5');oval(c,x,y+6,18,8,'#62483b');
  for(let i=0;i<11;i++){
    const side=i%2?1:-1;
    const tx=x+side*(7+Math.sin(i*13)*15),ty=y-(tall?35:19)+i*3;
    line(c,x,y+7,tx,ty,'#3e684f',2);
    c.save();c.translate(tx,ty);c.rotate(side*(.23+i*.14));
    const length=tall?22:16;
    c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-13,7,-12,-10,0,-length);
    c.bezierCurveTo(11,-11,14,5,0,9);
    c.fillStyle=gradient(c,-length,length+9,['#9cb77e','#6f9c7d','#b6c783'][i%3],i%2?'#426957':'#335d53');c.fill();
    line(c,0,8,0,-length+5,'#e2efb971',1.3);
    for(const d of [-1,1])line(c,0,0,6*d,-7,'#e2efb94a');
    c.restore();
  }
  if(f.id.endsWith('1')||f.id.endsWith('2')) {
    star(c,x+14,y-21,9,pink,6);
    oval(c,x+14,y-21,3,3,gold);
  }
}

export function animatePlant(c:Context,f:Fixture,frame:ComponentFrame) {
  if(!frame.active)return;
  shimmer(c,f,frame,'#deffaf');
  if(frame.reducedMotion)return;
  c.save();
  for(let i=0;i<5;i++) {
    const t=Math.min(1,Math.max(0,(frame.progress-.14)*2.6-i*.12));
    c.globalAlpha=Math.sin(Math.PI*t);
    oval(c,f.x+4+i*10,f.y+15+t*t*22,2.5,3.5,'#73b8d3');
    oval(c,f.x+3+i*10,f.y+14+t*t*22,1.5,2,'#ebffff');
  }
  c.restore();
}
export function posePlant(frame:ComponentFrame) {return {y:spring(frame)*-4,angle:spring(frame)*0.04};}
