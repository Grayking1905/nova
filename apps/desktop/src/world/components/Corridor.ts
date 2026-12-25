import type { Context } from './primitives';
import { rect, line, oval } from './primitives';
import { cream, gold, pink, mint, star, ring } from './Materials';
import { WORLD } from '../map';

export function drawCorridors(c:Context) {
  const {width,height}=WORLD;
  rect(c,18,18,width-36,height-36,42,'#706a74','#aa9ba0');
  for(let x=32;x<width-40;x+=64)for(let y=32;y<height-40;y+=64) {
    if((x-100+1170)%1170<984&&(y-100+840)%840<610)continue;
    rect(c,x,y,62,62,3,(x+y)%3?'#ffffff0d':'#241b2814');
  }
  for(const x of [1215,2385]){
    rect(c,x-32,42,64,height-84,22,'#524f60');
    for(const dx of [-25,25])line(c,x+dx,73,x+dx,height-73,'#eedfbd55',2);
  }
  for(const [i,y] of [860,1700,2520].entries()) {
    const color=[pink,mint,gold][i];
    rect(c,43,y-40,width-86,80,21,'#524f60');
    for(const dy of [-33,33])line(c,69,y+dy,width-69,y+dy,color+'88',2);
    for(const x of [630,1800,2970])for(const d of [-1,1]){
      line(c,x+d*116,y,x+d*455,y,'#eee4d22b',1);
      for(let j=0;j<2;j++){
        const px=x+d*(130+j*13);
        line(c,px,y-7,px+d*7,y,cream,2);line(c,px,y+7,px+d*7,y,cream,2);
      }
    }
    for(const x of [1215,2385]){
      oval(c,x,y,43,43,'#524f60');ring(c,x,y,34,34,color,2);star(c,x,y,17,color);
    }
  }
}
