import type { Context } from './primitives';
import { rect, line } from './primitives';

export function drawRug(c:Context,x:number,y:number,w:number,h:number,color:string,edge:string,r=26) {
  rect(c,x+2,y+5,w,h,r,'#41174128');
  rect(c,x,y,w,h,r,color,edge);
  c.save();
  c.beginPath(); c.roundRect(x+4,y+4,w-8,h-8,r-4); c.clip();
  for(let row=y+5;row<y+h;row+=6)line(c,x,row,x+w,row,'#ffffff11');
  for(let col=x+4;col<x+w;col+=9)line(c,col,y,col,y+h,'#40105608');
  c.lineWidth=2; c.strokeStyle=edge+'aa';
  c.beginPath(); c.roundRect(x+10,y+10,w-20,h-20,r-9); c.stroke();
  c.setLineDash([2,4]); c.strokeStyle='#fffbea85'; c.lineWidth=1.6;
  c.beginPath(); c.roundRect(x+18,y+18,w-36,h-36,Math.max(3,r-16)); c.stroke();
  c.setLineDash([]);
  for(const side of [-1,1])for(let i=-2;i<=2;i++){
    c.save();c.translate(x+w/2+side*(w/2-15),y+h/2+i*13);c.rotate(Math.PI/4);
    rect(c,-3,-3,6,6,1,i%2?edge:'#f4e6c4');
    c.restore();
  }
  c.restore();
}
