import type { Avatar } from '../../types';
import type { AvatarPose } from './AvatarMotion';
import { capsule, curve, material, oval, path, volume } from './AvatarPaint';

export function drawAvatarAccessories(c:CanvasRenderingContext2D,a:Avatar,p:AvatarPose) {
  const accessory=a.accessory||'none';
  if(a.style==='curly'||a.style==='bun'){
    c.save();c.translate(0,-69);
    for(const side of [-1,1]){
      c.globalAlpha=1-Math.max(0,side*p.facing);
      c.beginPath();c.ellipse(side*21-p.facing*2,9,3.6,5,.15*side,0,Math.PI*2);
      c.strokeStyle='#542336';c.lineWidth=2.35;c.stroke();
      c.strokeStyle='#ffbd42';c.lineWidth=1.38;c.stroke();
    }
    c.restore();
  }
  if(accessory==='none')return;
  c.save();c.translate(0,-70);
  if(accessory==='headphones'){
    curve(c,'M-25 3 C-29 -38 29 -38 25 3','#412052',6.8);
    curve(c,'M-26 -2 C-23 -36 23 -36 26 -2','#d7a2ff',3.7);
    for(const side of [-1,1]){
      c.save();
      const near=-side*p.facing;
      c.globalAlpha=Math.max(0,1-Math.max(0,-near)*1.65);
      c.translate(side*(24-10*Math.max(0,near)**2)-p.facing*3,1);
      c.scale(1+near*.38,1+near*.08);
      material(c,-6,-8,12,20,5,'#3e224b');
      material(c,-5,-7,12,18,5,'#e297ed');
      material(c,-3,-5,9,14,4,'#9253b7');
      curve(c,'M-2 -3 Q1 -6 4 -2','#f7b7ff',1.2);c.restore();
    }
  }else if(accessory==='cap'){
    path(c,'M-24 -9 C-25 -36 24 -36 24 -9Z',volume(c,0,-15,25,a.shirt),'#22132b66');
    oval(c,0,-28,3,1.8,a.shirt);
    curve(c,'M0 -27 Q-5 -19 -4 -10 M0 -27 Q12 -25 15 -10','#fff8de56',.86);
    c.translate(p.facing*6,0);c.globalAlpha=1-p.back;
    path(c,'M-24 -10 Q2 -14 24 -10 L30 -6 Q18 -3 1 -6 L-24 -7Z',volume(c,5,-11,19,a.shirt),'#35274480');
    curve(c,'M2 -16 L6 -21 M7 -16 L11 -21','#efeddd',1.9);
  }else if(accessory==='beanie'){
    material(c,-24,-31,48,25,14,a.shirt);
    for(let x=-16;x<=16;x+=4)curve(c,`M${x} -12 Q${x} -19 ${x*.6} -28`,'#ffffff2d',1.15);
    material(c,-25,-15,50,10,4,a.shirt);
    for(let x=-21;x<=21;x+=3)curve(c,`M${x} -13 L${x} -7`,'#24152735',.93);
    capsule(c,8,-13,7,7,1,'#ffe9b7');
    curve(c,'M10 -9 L12 -11 L13 -9','#be6249',1);
  }else{
    c.globalAlpha=1-p.back;
    const round=accessory==='round-glasses';
    const profile=Math.min(1,Math.abs(p.facing)**4*.45+p.back);
    c.translate(p.facing*profile*11,0);c.scale(1-profile*.35,1);
    const look=p.facing*7.6;
    const rim=round?'#241524':'#322642';
    const span=9.2-Math.abs(p.facing)*1.5;
    curve(c,`M-22 0 L${look-span-6} 2 M22 0 L${look+span+6} 2 M${look-3} 2 Q${look} 0 ${look+3} 2`,rim,1.23);
    for(const side of [-1,1]){
      c.save();c.translate(look+side*span,1.5);c.scale(1-.29*Math.max(0,p.facing*side),.89);
      c.beginPath();
      if(round)c.ellipse(0,0,8.2,8,0,0,Math.PI*2);
      else c.roundRect(-8,-6.7,16,13.2,4.4);
      c.fillStyle='#ffba7d0c';c.fill();c.strokeStyle=rim;c.lineWidth=1.23;c.stroke();
      curve(c,'M-6 -2 Q-5 -4 -3.8 -4.6','#fffde1aa',.9);
      c.restore();
    }
  }
  c.restore();
}
