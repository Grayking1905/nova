import type { Fixture } from '../map';
import type { Context } from './primitives';
import type { ComponentFrame } from './animation';
import { surface, rect, oval, line, text } from './primitives';
import { shimmer } from './animation';
export function drawNoticeboard(c:Context,f:Fixture) {
  surface(c,f.x,f.y,f.w,f.h,7,'#734e3e','#8c735a');
  rect(c,f.x+6,f.y+6,f.w-12,f.h-12,4,'#ffe5b4');
  text(c,f.id==='hub-directory'?'CAMPUS / 09':'TEAM MOMENTS',f.x+f.w/2,f.y+18,10,'#634337');
  for(let i=0;i<4;i++){
    const w=f.w/2-21,h=f.h/2-23;
    const x=f.x+14+(i%2)*(f.w/2-10),y=f.y+28+Math.floor(i/2)*(f.h/2-13);
    c.save();c.translate(x+w/2,y+3);c.rotate(Math.sin(i*4+.6)*.08);
    rect(c,-w/2+1,0,w,h,2,'#683e433f');
    rect(c,-w/2,-3,w,h,2,['#e7b567','#e6a2a5','#9ac6b1','#b3a4c9'][i]);
    for(let j=9;j<h-6;j+=6)line(c,5-w/2,j,w/2-8-(j*7)%9,j,'#5d49454a',1.5);
    oval(c,1,3,3,3,'#65484280');oval(c,0,1,3,3,'#68536b');oval(c,-1,0,1,1,'#ffebd2');
    c.restore();
  }
}
export function animateNoticeboard(c:Context,f:Fixture,frame:ComponentFrame){shimmer(c,f,frame);}
