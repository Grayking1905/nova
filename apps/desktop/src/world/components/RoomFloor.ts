import type { Context } from './primitives';
import { rect, oval, line } from './primitives';
import type { Zone } from '../map';
import { palette } from './Materials';

export function drawRoomFloor(c: Context, z: Zone) {
  const { w,h,id }=z;
  const {floor}=palette(id);
  c.save(); c.translate(z.x,z.y);
  c.beginPath(); c.roundRect(0,0,w,h,15); c.clip();
  c.fillStyle=floor; c.fillRect(0,0,w,h);
  if(['hub','studio','library','sprint'].includes(id)) {
    for(let row=0,y=0;y<h;row++,y+=32) {
      for(let x=-236+(row%3)*78;x<w;x+=236) {
        rect(c,x,y,236,32,1,(x+row)%3?'#ffffff14':'#9c4e4410','#80333420');
        line(c,x+1,y+2,x+234,y+2,'#fffbea46',1.5);
        const start=x+20+Math.abs(x*row%68);
        line(c,start,y+14,start+108,y+14,'#b2613720',1.3);
        line(c,start+28,y+23,start+60,y+23,'#fffbea43',2);
        if((row+x)%5===0) {
          oval(c,start+9,y+14,9,2.5,'#80413018');
          oval(c,start+8,y+14,4,1,'#75372229');
        }
      }
    }
  } else {
    const garden=id==='garden';
    for(let row=0,y=0;y<h;row++,y+=52) for(let col=0,x=0;x<w;col++,x+=52){
      const even=(col+row)%2===0;
      const tint=id==='lounge'?(even?'#fff1cd56':'#ffffff09'):(even?'#ffffff10':'#30067405');
      rect(c,x+1,y+1,50,50,garden?18:2,tint,garden?'#422a5700':'#422a5713');
      if(garden){
        for(let i=0;i<3;i++)oval(c,x+13+i*9,y+19+(row*col+i*5)%18,2,4,'#20675022',i-.8);
      } else if(id==='sprint'||id==='work') oval(c,x,y,2,2,'#3f366729');
    }
  }
  // Directional shadows at the skirting, with streaks from each window bay.
  const shadow=c.createLinearGradient(0,32,0,130);
  shadow.addColorStop(0,'#36154a40'); shadow.addColorStop(1,'#36154a00');
  c.fillStyle=shadow; c.fillRect(0,32,w,100);
  for(const edge of [0,w]){
    const shade=c.createLinearGradient(edge,0,edge===0?88:w-65,0);
    shade.addColorStop(0,'#40324446');shade.addColorStop(1,'#40324400');
    c.fillStyle=shade;c.fillRect(edge===0?0:w-65,0,edge===0?88:65,h);
  }
  for(const x of [120,191,262,650,721,792]) {
    const light=c.createLinearGradient(x,38,x+88,280);
    light.addColorStop(0,id==='meeting'||id==='stage'?'#ffe3db38':'#fffade87'); light.addColorStop(1,'#ffeeb000');
    c.beginPath(); c.moveTo(x,38); c.lineTo(x+65,38); c.lineTo(x+178,300); c.lineTo(x+113,300);
    c.fillStyle=light; c.fill();
  }
  c.restore();
}
