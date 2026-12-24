export type AvatarContext = CanvasRenderingContext2D;
type Fill = string | CanvasGradient;

export function capsule(c:AvatarContext,x:number,y:number,w:number,h:number,r:number,fill:Fill,stroke?:string) {
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
}

export function oval(c:AvatarContext,x:number,y:number,rx:number,ry:number,fill:Fill) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}

export function stroke(c:AvatarContext,points:[number,number][],color:string,width=1) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();
}

export function curve(c:AvatarContext,d:string,color:string,width=1) {
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
}

export function path(c:AvatarContext,d:string,fill:Fill,edge?:string,weight=1) {
  const outline = new Path2D(d);
  c.fillStyle=fill;c.fill(outline);
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke(outline);}
}

// Use the chosen swatch as the midtone. The same warm key and cool edge
// light follow the head, hair and clothes, including custom palette choices.
export function volume(c:AvatarContext,x:number,y:number,r:number,color:string,light=.18,shade=.28) {
  const surface=c.createRadialGradient(x-r*.3,y-r*.41,0,x,y,r);
  surface.addColorStop(0,mix(color,[255,232,197],light));
  surface.addColorStop(.52,color);
  surface.addColorStop(.87,mix(color,[36,19,49],shade));
  surface.addColorStop(1,mix(color,[96,70,113],shade*.82));
  return surface;
}

export function mix(color:string,other:[number,number,number],weight:number) {
  if(!/^#[a-f0-9]{6}$/i.test(color))return color;
  const n=parseInt(color.slice(1),16);
  const channel=(shift:number,value:number)=>Math.round(((n>>shift)&255)*(1-weight)+value*weight);
  return `rgb(${channel(16,other[0])},${channel(8,other[1])},${channel(0,other[2])})`;
}

export function material(c:AvatarContext,x:number,y:number,w:number,h:number,r:number,color:string,shade=.27) {
  const light=c.createLinearGradient(x,y,x+w,y+h*.08);
  light.addColorStop(0,mix(color,[60,33,65],shade*.86));
  light.addColorStop(.25,mix(color,[255,239,209],.095));
  light.addColorStop(.56,color);
  light.addColorStop(1,mix(color,[29,19,46],shade));
  capsule(c,x,y,w,h,r,light,'#24162d25');
  const fold=c.createLinearGradient(x,y,x,y+h);
  fold.addColorStop(0,'#fff7d615');fold.addColorStop(.57,'#28162600');fold.addColorStop(1,'#21163720');
  capsule(c,x,y,w,h,r,fold);
}
