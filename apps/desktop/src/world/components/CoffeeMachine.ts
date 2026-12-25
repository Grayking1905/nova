import { oak, mint, pink, gold, ink, sprig } from './Materials';
import type { ComponentFrame } from './animation';
import { pulse, steam, spring } from './animation';
import type { Context } from './primitives';
import { rect, oval, line, text, surface } from './primitives';
import type { Fixture } from '../map';
import { drawCup as cup } from './Cup';

export function drawCoffeeMachine(c: Context, f: Fixture) {
  const { x, y, w, h } = f;
  oak(c,x,y,w,h,9);
  rect(c, x + 8, y + 8, w - 16, h - 19, 6, '#e9dac1', '#d8bfa4');
  for (let i = 0; i < 20; i++) line(c, x + 10 + i * 14, y + h - 7, x + 10 + i * 14, y + h + 4, '#a8866c', 2);
  surface(c, x + 23, y + 9, 71, 52, 8, '#78545b', '#343341');
  rect(c, x + 31, y + 14, 54, 22, 4, '#303445');
  rect(c, x + 37, y + 18, 20, 7, 2, '#9dd4b9');
  oval(c, x + 75, y + 24, 4, 4, '#d7c3a2');
  for(let i=0;i<3;i++)oval(c,x+39+i*7,y+30,1.5,1.5,[pink,gold,mint][i]);
  line(c,x+73,y+24,x+76,y+21,ink,1.5);
  line(c,x+55,y+35,x+55,y+41,'#8c8387',4);
  line(c,x+57,y+39,x+76,y+39,ink,4);
  rect(c, x + 31, y + 42, 54, 15, 3, '#85838c');
  for (let i = 0; i < 6; i++) line(c, x + 36 + i * 8, y + 45, x + 36 + i * 8, y + 53, '#4d4b58');
  cup(c, x + 58, y + 46);
  rect(c, x + 108, y + 23, 114, 36, 7, '#76524b');
  for (let i = 0; i < 3; i++) cup(c, x + 126 + i * 35, y + 39,[pink,gold,mint][i]);
  surface(c, x + w - 52, y + 18, 28, 39, 4, '#b59b7a', '#94775b');
  rect(c, x + w - 47, y + 21, 18, 27, 2, '#ecdfc3');
  sprig(c,x+262,y+9,.82);
  for(let i=0;i<6;i++){
    const bx=x+112+i*7,by=y+11+3*Math.cos(i*7);
    oval(c,bx,by,3,5,'#68443b',i);line(c,bx-1,by-2,bx+1,by+2,'#d4a781');
  }
  text(c, 'N', x + w - 38, y + 39, 12, '#9f7f65', 800);
  text(c, 'BREW SOMETHING GOOD', x + 169, y + 77, 10, ink);
}

export function animateCoffeeMachine(c:Context,f:Fixture,frame:ComponentFrame) {
  steam(c,f.x+f.w*.2,f.y+f.h*.47,frame);
  const fill=frame.active?frame.progress:0;
  if(fill>0){
    rect(c,f.x+f.w*.126,f.y+f.h*.20,22*fill,7,2,gold);
    if(!frame.reducedMotion && fill<.6)line(c,f.x+f.w*.2,f.y+f.h*.37,f.x+f.w*.2,f.y+f.h*.5,'#663728',3);
  }
  pulse(c,f,frame,gold);
}
export function poseCoffeeMachine(frame:ComponentFrame) {return {y:spring(frame)*-3,angle:spring(frame)*0};}
