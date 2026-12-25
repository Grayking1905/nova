import { fabric, palette, gradient } from './Materials';
import type { ComponentFrame } from './animation';
import { spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, line } from './primitives';
import type { Fixture } from '../map';

export function drawChair(c:Context,f:Fixture) {
  const {fabric:cloth,seam}=palette(f.zoneId);
  const swivel=['work','meeting','sprint'].includes(f.zoneId);
  const lounge=['hub','stage','lounge'].includes(f.zoneId);
  const timber='#885e47';
  c.save();c.translate(f.x+26,f.y);
  oval(c,3,52,27,10,'#31293525');
  if(swivel){
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5+.32,x=Math.cos(a)*23,y=50+Math.sin(a)*10;
      line(c,0,47,x,y,'#3b3a46',4);line(c,0,46,x,y-1,'#92929a',1.2);
      oval(c,x,y+2,3.1,3.3,'#323342');
    }
    rect(c,-5,30,10,21,4,seam);
  }else{
    for(const side of [-1,1]){
      line(c,side*16,33,side*20,55,timber,6);
      line(c,side*16,33,side*20,53,'#d4a272',2);
    }
  }
  rect(c,-24,13,48,32,10,swivel?seam:timber);
  fabric(c,-22,12,44,27,10,cloth,seam);
  oval(c,0,20,19,9,'#36203640');
  // Curved shell behind a softly rounded lumbar cushion.
  const top=swivel?-19:lounge?-10:-6;
  c.beginPath();c.moveTo(-22,20);c.quadraticCurveTo(-34,top,0,top);
  c.quadraticCurveTo(34,top,22,20);c.quadraticCurveTo(0,13,-22,20);
  c.fillStyle=gradient(c,top,29,swivel?'#5c6471':'#e0b58b',swivel?seam:timber);c.fill();
  fabric(c,-21,top+4,42,9-top,10,cloth,seam);
  if(swivel){
    rect(c,-14,top+2,28,9,4,seam);line(c,-10,top+4,10,top+4,'#ffffff55',2);
    for(let i=0;i<5;i++)line(c,-12+i*6,-3,-12+i*6,6,'#ffffff30',1.4);
  }else for(const dx of [-8,8]){
    oval(c,dx,5,2.4,2.2,'#fff5e356');oval(c,dx,4,2.3,2.1,seam);
  }
  for(const side of [-1,1]){
    const x=side*22;
    if(lounge)fabric(c,x-5,8,10,29,5,cloth,seam);
    else {
      line(c,x,25,x,38,swivel?seam:timber,4);
      rect(c,x-3,12,7,17,3,swivel?'#414452':timber);
      line(c,x-1,14,x-1,24,'#fff3d366',2);
    }
  }
  c.restore();
}

export function animateChair(c:Context,f:Fixture,frame:ComponentFrame) {
  if(frame.occupied)oval(c,f.x+26,f.y+33,20,7,'#30273638');
}
export function poseChair(frame:ComponentFrame) {return {y:spring(frame)*1.6+(frame.occupied?1:0)};}
