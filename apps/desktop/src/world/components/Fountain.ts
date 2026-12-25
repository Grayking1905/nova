import type { Fixture } from '../map';
import type { Context } from './primitives';
import type { ComponentFrame } from './animation';
import { line, oval } from './primitives';
import { gradient, ring, cream, gold, mint, pink, star } from './Materials';

export function drawFountain(c:Context,f:Fixture) {
  const x=f.x+120,y=f.y+75;
  oval(c,x+4,y+12,120,76,'#31645b66');
  oval(c,x,y+8,120,75,gradient(c,y,84,'#827575','#ab9280','#80695d'));
  oval(c,x,y,120,75,cream);
  for(let i=0;i<30;i++){
    const a=i*Math.PI/15;
    line(c,x+Math.cos(a)*104,y+Math.sin(a)*59,x+Math.cos(a)*119,y+Math.sin(a)*74,'#ad91768f',2);
  }
  ring(c,x,y,117,72,'#d7c0a5',2);
  const water=c.createLinearGradient(x,y-60,x,y+60);
  water.addColorStop(0,'#407e88');water.addColorStop(1,'#96d3c1');
  oval(c,x,y,105,61,water);
  ring(c,x,y,103,60,'#4d918e',5);
  for(const dx of [-74,69]){
    oval(c,x+dx,y+9,17,10,'#267c60');oval(c,x+dx,y+6,17,10,'#94bc78');
    star(c,x+dx,y+3,8,pink,6);
    oval(c,x+dx*.77,y+24,11,7,'#5d9e72');
  }
  oval(c,x,y,23,17,'#44518c66');
  oval(c,x,y-9,18,19,'#b2a5ac');
  oval(c,x,y-26,34,21,'#af907a'); oval(c,x,y-32,35,21,cream);
  oval(c,x,y-32,26,14,'#509fa9'); ring(c,x,y-32,23,11,mint);
  star(c,x,y-51,14,gold);
}
export function animateFountain(c:Context,f:Fixture,frame:ComponentFrame) {
  const x=f.x+120,y=f.y+75;
  const t=frame.reducedMotion?0:frame.tick/1200;
  const boost=frame.active&&!frame.reducedMotion?Math.sin(frame.progress*Math.PI):0;
  for(let i=0;i<22;i++){
    const a=i*2.4,r=40+Math.cos(i*4)*34;
    const dx=x+r*Math.cos(a),dy=y+r*.65*Math.sin(a);
    line(c,dx-4,dy,dx+4+Math.cos(i+t*3)*3,dy,'#ddffff77',1.5);
  }
  for(const d of [-1,1]){
    c.save();
    for(let i=0;i<3;i++){
      const wave=(t+i/3)%1;
      c.globalAlpha=(1-wave)*.8;
      ring(c,x+d*39,y+14,4+wave*24,2+wave*14,cream);
    }
    c.globalAlpha=.8;
    c.beginPath();c.moveTo(x+d*18,y-27);c.quadraticCurveTo(x+d*29,y-29,x+d*39,y+14);
    c.lineWidth=6;c.strokeStyle='#a9e7e5aa';c.stroke();
    for(let j=0;j<9;j++){
      const p=(t*1.8+j/9)%1;
      oval(c,x+d*(18+21*p),y-27+41*p*p,2.4,3.7,'#bffffe');
    }
    for(let j=0;j<4;j++){
      const p=(t+j/4)%1;
      oval(c,x+d*(6+17*p),y-33-(26+boost*46)*Math.sin(Math.PI*p),2.3,3.4,cream);
    }
    c.restore();
  }
}
