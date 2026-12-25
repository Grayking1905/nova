import { oak, gold, ink, mint, pink, violet, cream, sprig } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, spring } from './animation';
import type { Context } from './primitives';
import { rect, line } from './primitives';
import type { Fixture } from '../map';

export function drawBookshelf(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  rect(c,x+1,y+2,w-2,h+5,3,'#875d48');
  oak(c,x-3,y-7,w+6,10,4);
  rect(c, x + 5, y + 6, w - 10, h - 16, 2, '#4f3937');
  sprig(c,x+20,y-3,.69);
  rect(c,x+42,y-6,36,6,1,ink);
  rect(c,x+47,y-11,32,5,1,pink);
  let offset = 10;
  for (let i = 0; i < 10; i++) {
    const bw = i % 3 === 0 ? 10 : 7;
    const bh = 23 + (i % 4) * 3;
    c.save();c.translate(x+offset,y+h-12);if(i===9)c.rotate(.19);c.translate(-x-offset,12-y-h);
    rect(c, x + offset, y + h - 12 - bh, bw, bh, 1, [mint,pink,gold,'#aa6358',violet][(i+(Number(f.id.slice(-1))||0))%5]);
    line(c, x + offset + 2, y + h - 18, x + offset + bw - 2, y + h - 18, '#ffffff60');
    line(c,x+offset+2,y+h-8-bh,x+offset+bw-2,y+h-8-bh,cream,1.5);
    line(c,x+offset+2,y+h-12-bh,x+offset+2,y+h-13,'#ffffff3f',1.4);
    c.restore();
    offset += bw + 2;
  }
  for(const dx of [111,122]){
    rect(c,x+dx,y+10,10,32,2,ink);
    rect(c,x+dx+2,y+14,6,11,1,cream);
    rect(c,x+dx+3,y+34,4,4,2,gold);
  }
  oak(c,x+2,y+h-12,w-4,5,2);
}

export function animateBookshelf(c:Context,f:Fixture,frame:ComponentFrame) {
  if(frame.active){
    const lift=frame.reducedMotion?0:Math.sin(Math.PI*frame.progress)*15;
    c.save();c.globalAlpha=Math.sin(Math.PI*frame.progress);
    rect(c,f.x+f.w*.43,f.y-14-lift,25,5,2,'#ff9d36');
    rect(c,f.x+f.w*.4,f.y-10-lift,34,25,4,'#ffca28','#b99b68');
    rect(c,f.x+f.w*.43,f.y-5-lift,28,17,2,'#fff5df');
    line(c,f.x+f.w*.47,f.y-lift,f.x+f.w*.64,f.y-lift,'#bda487');
    line(c,f.x+f.w*.47,f.y+5-lift,f.x+f.w*.61,f.y+5-lift,'#d0bfa3');
    c.restore();
  }
  shimmer(c,f,frame);
}
export function poseBookshelf(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:0};}
