import type { Context } from './primitives';
import { oval } from './primitives';
export function drawPathTrail(c:Context,origin:{x:number;y:number},path:{x:number;y:number}[],tick=0) {
  if(!path.length)return;
  c.save();c.beginPath();c.moveTo(origin.x,origin.y);for(const p of path)c.lineTo(p.x,p.y);
  c.lineCap='round';c.strokeStyle='#6500efd0';c.lineDashOffset=-tick/46;c.lineWidth=4;c.setLineDash([4,9]);c.stroke();c.setLineDash([]);
  const destination=path[path.length-1];
  oval(c,destination.x,destination.y,17,9,'#6500ef2a');
  c.beginPath();c.ellipse(destination.x,destination.y,17,9,0,0,Math.PI*2);c.strokeStyle='#6500ef';c.lineWidth=2;c.stroke();
  oval(c,destination.x,destination.y,3,3,'#ffca28');c.restore();
}
