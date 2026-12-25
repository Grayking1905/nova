import { drawWindowBay } from './WindowBay';
import type { Context } from './primitives';
import { rect, line, oval, text } from './primitives';
import { cream, gold, ink, palette, display, star } from './Materials';
import type { Zone } from '../map';

export function drawRoomArchitecture(c:Context,z:Zone,number:number) {
  const {w,h,id}=z;
  const {edge,seam,trim}=palette(id);
  c.save(); c.translate(z.x,z.y);
  // Cutaway back wall. The north passage stays clear on both lower floors.
  for(const x of [0,610]){
    rect(c,x,0,450,48,5,seam);
    for(let i=0;i<14;i++)line(c,x+8+i*32,9,x+8+i*32,43,'#ffffff1e',2);
    rect(c,x,39,450,9,2,edge);
    rect(c,x,-4,450,15,4,cream,'#381e5b73');
    line(c,x+5,40,x+445,40,'#f9dbaf88',2);
  }
  if(z.y===100) {
    rect(c,445,-3,170,51,2,seam);
    rect(c,444,-4,172,15,2,cream);
    for(const x of [476,530,584])star(c,x,29,9,trim);
  }
  for(const x of [120,650])drawWindowBay(c,x,id==='meeting'||id==='stage',number+x/10);
  for(const x of [0,w-16]){
    rect(c,x,0,16,h,6,seam);
    rect(c,x,-4,16,h-4,6,cream);
    for(let y=48;y<h-40;y+=98) {
      rect(c,x+3,y,10,66,3,edge);
      rect(c,x+6,y+6,4,53,2,'#ffedd551');
    }
  }
  for(const x of [0,610]) {
    rect(c,x,h-14,450,24,5,seam);
    rect(c,x,h-18,450,14,4,cream);
    for(let i=0;i<5;i++)rect(c,x+20+i*84,h-2,74,4,2,'#ffffff48');
  }
  const y=h-59;
  rect(c,402,y+4,256,38,10,edge);
  rect(c,402,y,256,38,10,ink,cream);
  oval(c,424,y+19,13,13,gold);
  text(c,`0${number}`,424,y+24,13,ink,900);
  display(c,z.name,531,y+26,id==='library'?16:18,cream);
  star(c,635,y+19,9,id==='sprint'?gold:trim);
  c.restore();
}
