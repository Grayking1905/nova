import { gold, pink, mint, violet, ink, star } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, line, surface } from './primitives';
import type { Fixture } from '../map';

export function drawWhiteboard(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  surface(c, x - 6, y - 5, w + 12, h + 6, 10, '#937d73', '#6e5348');
  rect(c, x, y, w, h - 3, 7, '#393a4c');
  rect(c, x + 5, y + 4, w - 10, h - 12, 3, '#faf7ed');
  for (let i = 0; i < 5; i++) {
    const sx = x + 20 + i * 48;
    rect(c, sx + 1, y + 12, 33, 27, 2, '#423d4520');
    rect(c, sx, y + 10 + (i % 2) * 3, 33, 26, 2, [pink, gold, mint][i % 3]);
    oval(c,sx+16,y+12+i%2*3,2,2,ink);
    line(c, sx + 6, y + 18, sx + 25, y + 18, '#68606255');
    line(c, sx + 6, y + 23, sx + 20, y + 23, '#68606235');
  }
  rect(c,x+294,y+9,53,34,5,'#f4e9f8','#c6b1d4');
  if(f.zoneId==='meeting'){
    oval(c,x+320,y+26,12,9,violet);
    oval(c,x+320,y+26,7,5,gold);
  }else if(f.zoneId==='sprint'){
    for(let i=0;i<4;i++)rect(c,x+304+i*9,y+31-i*6,6,8+i*6,2,violet);
  }else star(c,x+320,y+24,12,violet);
  // A hand-drawn flow connects the notes to a small idea sketch.
  line(c, x + 263, y + 25, x + 282, y + 25, '#aa9777', 2);
  line(c, x + 276, y + 20, x + 282, y + 25, '#aa9777', 2);
  line(c, x + 276, y + 30, x + 282, y + 25, '#aa9777', 2);
  rect(c, x + 10, y + h - 3, w - 20, 5, 2, '#d0c9c0');
  if (f.type === 'board') {
    for (let i = 0; i < 3; i++) rect(c, x + w - 70 + i * 15, y + h - 5, 11, 4, 1, ['#796596', '#648d9f', '#a46c65'][i]);
  }
}

export function animateWhiteboard(c:Context,f:Fixture,frame:ComponentFrame) { if(frame.active){c.save();c.globalAlpha=Math.sin(Math.PI*frame.progress);line(c,f.x+20,f.y+f.h-15,f.x+20+(f.w-40)*frame.progress,f.y+f.h-15,'#796596',3);c.restore();}shimmer(c,f,frame); }
export function poseWhiteboard(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:spring(frame)*0};}
