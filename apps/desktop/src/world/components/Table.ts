import { oak, gold, ink, mint, pink, violet, sprig, star, cream, palette, ring } from './Materials';
import type { ComponentFrame } from './animation';
import { shimmer, spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, line, text } from './primitives';
import type { Fixture } from '../map';
import { drawCup as cup } from './Cup';
import { drawNotebook as notebook } from './Notebook';

export function drawTable(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  const reception = f.variant === 'reception';
  const {seam}=palette(f.zoneId);
  const radius=reception ? 32 : f.zoneId==='sprint'?18:h/2;
  for(const px of [x+w*.18,x+w*.82]){
    rect(c,px-10,y+h-18,20,38,5,'#705042');
    line(c,px-6,y+h-5,px-6,y+h+15,'#bc8d67',3);
  }
  rect(c,x+9,y+16,w-18,h,radius,seam);
  oak(c,x,y,w,h,radius);
  rect(c,x+8,y+6,w-16,h-12,radius-6,'#fff3d02f','#8c613939');
  if (reception) {
    // Fluted front and curved reception counter.
    for (let i=0;i<23;i++) line(c,x+24+i*11,y+h+4,x+24+i*11,y+h+14,'#514960',5);
    sprig(c,x+59,y+31,.82);
    rect(c,x+91,y+37,104,42,9,'#a099ad');
    cup(c,x+215,y+65);
    oval(c,x+216,y+31,11,8,'#8c634b');oval(c,x+216,y+27,9,8,gold);
    star(c,x+213,y+24,3,cream);

    rect(c, x + 111, y + 11, 59, 35, 5, '#4b5261');
    rect(c, x + 116, y + 15, 49, 25, 2, violet);
    text(c, 'HELLO!', x + 140, y + 32, 10, cream);
    rect(c, x + 109, y + 53, 54, 12, 3, '#f8f2e2');
    notebook(c, x + 24, y + 43, mint);
    rect(c, x + w - 50, y + 33, 27, 22, 4, pink, ink);
    text(c, 'N', x + w - 36, y + 48, 11, ink, 800);
  } else if (f.variant === 'conference') {
    const cx=x+w/2, cy=y+h/2;
    if(f.zoneId==='meeting'){
      oval(c,cx,cy,36,30,seam);ring(c,cx,cy,29,23,mint,3);
      for(let i=-3;i<=3;i++)line(c,cx+i*6,cy-12+Math.abs(i*3),cx+i*6,cy+12-Math.abs(i*3),cream,2);
    } else if(f.zoneId==='studio') {
      oval(c,cx,cy,33,24,cream,.3);
      [pink,violet,mint,gold,'#f36057'].forEach((paint,i)=>oval(c,cx-21+i*10,cy-7+Math.sin(i*1.6)*7,5,5,paint));
      line(c,cx-12,cy+20,cx+28,cy-13,ink,3);
    } else if(f.zoneId==='sprint') {
      for(let i=0;i<3;i++)for(let n=0;n<2;n++)rect(c,cx-23+i*22,cy-20+n*24,18,19,2,[gold,pink,mint][i]);
    }
    if(f.zoneId==='library'){
      for(const dx of [0,42]){
        rect(c,cx+23+dx,cy-28,42,61,4,seam);
        rect(c,cx+23+dx,cy-32,41,60,5,cream);
        for(let i=0;i<7;i++)line(c,cx+28+dx,cy-21+i*6,cx+55+dx,cy-21+i*6,'#b47662',1.6);
      }
    }else{
      sprig(c,x+w-92,y+43,1.15);
      notebook(c,x+w-126,y+75,ink,.15);
      cup(c,x+66,y+86);
    }
    notebook(c, x + 83, y + 27, violet, .15);
    rect(c, x + 114, y + 22, 48, 51, 2, '#fff8e9', '#ddccb0');
    line(c, x + 123, y + 35, x + 148, y + 35, '#b5b8a6', 2);
    line(c, x + 123, y + 43, x + 142, y + 43, '#b5b8a6');
    for (let i = 0; i < 3; i++) rect(c, x + 30 + i * 10, y + 35 + i * 5, 18, 17, 2, [pink, mint, gold][i]);
    line(c, x + 167, y + 63, x + 175, y + 27, '#9e7a64', 3);
    cup(c, x + w - 45, y + 60);
  } else {
    notebook(c, x + w / 2 - 15, y + 13, f.id === 'garden-table' ? '#7c9b83' : '#bf9bad');
    cup(c, x + 27, y + 30);
    oval(c, x + w - 23, y + h - 19, 11, 8, '#e9d3b3');
    oval(c, x + w - 23, y + h - 20, 7, 5, '#b78b60');
  }
}

export function animateTable(c:Context,f:Fixture,frame:ComponentFrame) { shimmer(c,f,frame); }
export function poseTable(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:spring(frame)*0};}
