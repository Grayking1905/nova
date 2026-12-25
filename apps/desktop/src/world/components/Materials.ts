import type { Context } from './primitives';
import { line, oval, rect } from './primitives';

export const ink='#383546', cream='#fff4da', violet='#83729e', pink='#e8a7a0', gold='#edbf79', mint='#9fcab3';

// Floors, woven wool, binding, upholstery, welt and accent.
const finishes = {
  stage:   ['#aaa3ac','#676177','#524959','#bf8587','#7b515e',gold],
  studio:  ['#dfc1a0','#d29d86','#a67061','#8287a2','#505470',cream],
  garden:  ['#b4c8a2','#8fb8a1','#587a68','#88ab91','#476c60',gold],
  work:    ['#c6ced0','#97b1ba','#668291','#607992','#394659',mint],
  hub:     ['#dec5a9','#b7adbf','#89809d','#817897','#534d6b',gold],
  lounge:  ['#d8bcab','#d1a497','#a67268','#648d88','#365759',cream],
  meeting: ['#a2aaba','#636b86','#454961','#8cb6bb','#47626a',pink],
  sprint:  ['#c1cabb','#9cbaad','#608879','#d29f69','#895c48',violet],
  library: ['#c59e80','#a67471','#744e4c','#7c9986','#445f56',gold],
} as const;
export function palette(id: string) {
  const [floor, rug, edge, fabric, seam, trim] = finishes[id as keyof typeof finishes] ?? finishes.hub;
  return { floor, rug, edge, fabric, seam, trim };
}

export function gradient(c:Context,y:number,height:number,...colors:string[]) {
  const g=c.createLinearGradient(0,y,0,y+height);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

// End grain, fine growth lines and a rounded lip catch the window light.
export function oak(c:Context,x:number,y:number,w:number,h:number,r=7) {
  rect(c,x,y+7,w,h,r,'#805847','#51383a88');
  rect(c,x,y+3,w,h,r,gradient(c,y,h,'#b18a65','#a57252'));
  rect(c,x,y,w,h,r,gradient(c,y,h,'#f0d3aa','#dcad82','#e9c29a'),'#ffebc699');
  c.save();c.clip();
  for(let i=0;i<h/5;i++){
    const px=x+(i*73%w),py=y+i*5+2;
    c.beginPath();c.moveTo(px-46,py);c.bezierCurveTo(px,py-2,px+17,py+2,px+68,py);
    c.lineWidth=1;c.strokeStyle=i%2?'#86513130':'#fff5cd69';c.stroke();
  }
  c.restore();
}

export function star(c: Context, x: number, y: number, radius: number, color: string, rays = 8) {
  c.save();
  c.translate(x,y);
  for (let i=0; i<rays; i++) {
    c.rotate(Math.PI*2/rays);
    line(c,0,0,0,radius,color,radius*.32);
  }
  c.restore();
}

export function ring(c: Context, x:number, y:number, rx:number, ry:number, color:string, width=2, angle=0) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}

export function fabric(c:Context,x:number,y:number,w:number,h:number,r:number,base:string,edge:string) {
  rect(c,x,y+5,w,h,r,edge,'#43364748');
  const light=c.createLinearGradient(x,y,x,y+h);
  light.addColorStop(0,base);
  light.addColorStop(.04,base);
  light.addColorStop(.13,base);
  light.addColorStop(.8,base);
  light.addColorStop(1,edge);
  rect(c,x,y,w,h,r,light,'#43364742');
  const sheen=c.createLinearGradient(x,y,x+w*.1,y+h);
  sheen.addColorStop(0,'#fff4df78');
  sheen.addColorStop(.42,'#fff4df16');
  sheen.addColorStop(1,'#30243938');
  rect(c,x,y,w,h,r,sheen);
  rect(c,x+3,y+3,w-6,h-6,Math.max(2,r-3),'#ffffff04','#fff8eb42');
}

export function sprig(c:Context,x:number,y:number,scale=1) {
  c.save(); c.translate(x,y); c.scale(scale,scale);
  oval(c,3,6,14,9,'#39194637');
  oval(c,0,2,12,11,'#b66454');
  oval(c,0,-2,13,10,'#ffddac');
  oval(c,0,-2,10,8,'#694052');
  for(let i=0;i<8;i++){
    c.rotate(Math.PI/4);
    oval(c,0,-9,4.6,10,['#356859','#649477','#aac681'][i%3],.21);
    line(c,0,-3,1,-14,'#efffbd70',1.2);
  }
  c.restore();
}

export function display(c:Context,label:string,x:number,y:number,size:number,color:string) {
  c.save();
  c.font=`900 ${size}px "Archivo Variable", "Arial Black", sans-serif`;
  c.textAlign='center';
  c.fillStyle=color;
  c.fillText(label,x,y);
  c.restore();
}
