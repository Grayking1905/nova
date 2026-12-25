import { gold, pink, star, mint } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, pulse, spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, text, surface } from './primitives';
import type { Fixture } from '../map';

export function drawScreen(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  surface(c, x - 6, y - 5, w + 12, h + 6, 10, '#b4a7c4', '#9484a7');
  rect(c, x, y, w, h - 3, 7, '#393a4c');
    const screen = c.createLinearGradient(x, y, x + w, y + h);
    screen.addColorStop(0, '#786997'); screen.addColorStop(1, '#323448');
    c.fillStyle = screen; c.beginPath(); c.roundRect(x + 6, y + 5, w - 12, h - 14, 4); c.fill();
    c.save(); c.beginPath(); c.roundRect(x + 6, y + 5, w - 12, h - 14, 4); c.clip();
    oval(c, x + w - 30, y + 8, 68, 38, '#b5a5de12', -.6);
    oval(c, x + w - 42, y + 30, 37, 22, '#b5a5de16', -.6);
    c.restore();
    if(f.zoneId==='stage'){
      star(c,x+38,y+30,17,gold);
      text(c,'THE FORUM',x+69,y+37,21,'#fffbea',900,'left');
      for(let i=0;i<5;i++)rect(c,x+241+i*8,y+20+i%3*4,4,24-i%3*8,2,pink);
    } else {
      c.save(); c.translate(x+69,y+29); c.scale(2.7,1); star(c,0,0,17,gold); c.restore();
      for(let i=0;i<3;i++)rect(c,x+147,y+14+i*12,108-i*23,6,3,[mint,pink,gold][i]);
    }
    oval(c, x + w / 2, y + h - 7, 2, 2, '#c2aaf0');

  for(const px of [x+24,x+w-38]){
    rect(c,px,y+h,14,12,2,'#545163');
    rect(c,px-6,y+h+10,26,4,2,'#393a4c');
  }
  rect(c, x + 10, y + h - 3, w - 20, 5, 2, '#d0c9c0');
}

export function animateScreen(c:Context,f:Fixture,frame:ComponentFrame) {
  if(!frame.reducedMotion) {
    const t=(frame.tick/5300)%1;
    c.save();c.beginPath();c.roundRect(f.x+6,f.y+6,f.w-12,f.h-20,4);c.clip();
    const x=f.x-60+t*(f.w+150);
    c.strokeStyle='#ffffff16'; c.lineWidth=20;c.beginPath();c.moveTo(x,f.y);c.lineTo(x-46,f.y+f.h);c.stroke();
    c.restore();
  }
  pulse(c,f,frame,pink);shimmer(c,f,frame,gold);
}
export function poseScreen(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:spring(frame)*0};}
