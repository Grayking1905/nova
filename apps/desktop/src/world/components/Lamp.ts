import type { Fixture } from '../map';
import type { Context } from './primitives';
import type { ComponentFrame } from './animation';
import { gradient, ink, gold } from './Materials';
import { oval, line } from './primitives';

function shade(c:Context,x:number,y:number,on:boolean) {
  c.save();c.translate(x,y);
  c.beginPath();c.moveTo(-14,1);c.quadraticCurveTo(0,-5,14,1);c.lineTo(23,24);
  c.quadraticCurveTo(0,31,-23,24);c.closePath();
  c.fillStyle=on?gradient(c,0,25,'#e7a96d','#ffdf9a','#fff4c7'):gradient(c,0,25,'#a79085','#d9bfa4','#ac9289');c.fill();
  for(let i=-4;i<=4;i++)line(c,i*3,2,i*5,24,'#70453729',1.3);
  oval(c,0,24,23,4,on?'#fff5cb':'#846c64');
  oval(c,0,25,7,4,on?'#fffefa':'#c9baa6');
  c.restore();
}

export function drawLamp(c:Context,f:Fixture) {
  const x=f.x+f.w/2,y=f.y-11;
  oval(c,x+4,y+72,25,8,'#4b363532');
  oval(c,x,y+67,18,7,ink);oval(c,x,y+65,18,7,'#b8895e');
  oval(c,x,y+64,13,5,'#5c4845');
  line(c,x,y+63,x,y+16,'#694d40',6);
  line(c,x-1,y+62,x-1,y+15,gold,2);
  oval(c,x,y+54,5,5,'#c59766');
  shade(c,x,y,false);
}

export function animateLamp(c:Context,f:Fixture,frame:ComponentFrame) {
  const x=f.x+f.w/2,y=f.y-11;
  c.save();
  c.globalAlpha=frame.openness;
  const light=c.createRadialGradient(x,y+48,5,x,y+48,101);
  light.addColorStop(0,'#ffdf9499');light.addColorStop(1,'#ffd07c00');
  oval(c,x,y+48,101,92,light);
  const beam=gradient(c,y+24,51,'#fff4c081','#ffefa525');
  c.beginPath();c.moveTo(x-18,y+24);c.lineTo(x+18,y+24);c.lineTo(x+52,y+70);c.lineTo(x-52,y+70);c.fillStyle=beam;c.fill();
  oval(c,x,y+70,52,14,'#fff6be34');
  shade(c,x,y,true);
  c.restore();
  const pull=frame.reducedMotion?0:Math.sin(Math.PI*Math.min(1,Math.max(0,(frame.progress-.08)*7)));
  line(c,x-15,y+25,x-15,y+35+4*pull,'#61463e',1.5);
  oval(c,x-15,y+35+4*pull,3,3,gold);
}
