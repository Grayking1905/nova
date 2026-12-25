import { fabric, palette, cream, gold, pink, oak, gradient } from './Materials';
import type { ComponentFrame } from './animation';
import { spring } from './animation';
import type { Context } from './primitives';
import { rect, line, oval } from './primitives';
import type { Fixture } from '../map';

export function drawSofa(c:Context,f:Fixture) {
  const {x,y,w,h}=f;
  const {fabric:cloth,seam}=palette(f.zoneId);
  const bench=f.zoneId==='garden';
  for(const px of [x+17,x+w-29]){
    rect(c,px,y+h-22,12,31,3,'#724b3c');
    line(c,px+3,y+h-12,px+3,y+h+6,'#ba895e',3);
    if(bench)rect(c,px,y-8,12,h,4,'#774f3b');
  }
  rect(c,x+4,y+h-26,w-8,25,9,gradient(c,y+h-26,25,seam,'#544044'));
  if(bench){
    for(let i=0;i<3;i++)oak(c,x,y-12+i*14,w,10,3);
    oak(c,x,y+30,w,34,5);
  }else{
    rect(c,x,y-9,w,h-9,18,seam);
  }
  const count=w<200?1:3;
  const width=(w-40)/count;
  for(let i=0;i<count;i++){
    const left=x+20+i*width;
    if(!bench){
      fabric(c,left-1,y-13,width,49,14,cloth,seam);
      for(const dx of [.32,.68]){
        const cx=left+width*dx;
        oval(c,cx,y+12,5,4,'#fff0dd56');oval(c,cx,y+10,5,4,seam);
        oval(c,cx,y+11,3,3,cloth);
      }
    }
    fabric(c,left+1,y+32,width-2,bench?27:h-47,10,cloth,seam);
    line(c,left+9,y+35,left+width-9,y+35,'#49323f55',3);
  }
  for(const px of [x-2,x+w-22]){
    if(bench)oak(c,px,y+11,24,47,6);
    else fabric(c,px,y+5,24,h-17,11,cloth,seam);
  }
  if(!bench&&w>200){
    const px=x+w-52;
    rect(c,px,y+25,39,h-20,5,gradient(c,y+25,h-20,'#f9dfb7','#d8af84','#a67b68'));
    for(let i=0;i<8;i++){
      line(c,px+i*5,y+h+2,px+i*5-1,y+h+9,cream,2);
      line(c,px+i*5,y+27,px+i*5,y+h,'#fff2ce51',2);
    }
    for(const dy of [6,11])line(c,px,y+h-dy,px+38,y+h-dy,cream,2);
  }
}

export function pillows(c:Context,f:Fixture,progress=1) {
  for(const side of [-1,1]){
    const phase=Math.min(1,Math.max(0,progress*3));
    c.save();c.translate(f.x+f.w/2+side*(f.w/2-31),f.y+24+Math.sin(Math.PI*phase)*3);
    c.rotate(side*.33);
    fabric(c,-16,-17,32,34,9,side===1?pink:gold,'#97675c');
    c.rotate(Math.PI/4);
    rect(c,-8,-8,16,16,1,'#ffffff14',cream);
    rect(c,-4,-4,8,8,1,cream);
    c.restore();
  }
}
export function animateSofa(c:Context,f:Fixture,frame:ComponentFrame) {
  pillows(c,f,frame.reducedMotion?1:frame.progress);
}
export function poseSofa(frame:ComponentFrame) {return {y:spring(frame)*1.5};}
