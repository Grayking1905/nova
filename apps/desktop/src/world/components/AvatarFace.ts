import type { Avatar } from '../../types';
import type { AvatarPose } from './AvatarMotion';
import type { AvatarContext } from './AvatarPaint';
import { curve, mix, oval, path } from './AvatarPaint';

const ink = '#210f22';
const aperture = new Path2D('M-5.6 1.2 C-3.8 -2.8 .6 -3.9 5.6 -2 Q3.7 3.9 -5.6 2Z');

function drawEye(c:AvatarContext, a:Avatar, p:AvatarPose, side:number) {
  const far = Math.max(0, side*p.facing);
  const joy = Math.max(p.laugh, p.celebrate*.85, p.heart*.36);
  const open = 1-Math.max(p.blink, p.sleep, joy);
  const wing = ['curly','long','bun','ponytail'].includes(a.style);
  c.save();
  c.translate(side*(9.1-Math.abs(p.facing)*1.8)+p.facing*7.2,.25);
  c.scale(side*(1-far*.42),1);
  c.save();
  c.translate(0,-p.surprise*2-(side>0?p.think*2.1:0)+joy*.65);
  path(c,wing?'M-5 -5 Q1.6 -11 6 -6.1 Q2 -8.2 -4.5 -3.8Z':
    'M-5 -5.5 L1 -8 Q4 -9 6.2 -6.2 L2 -6.4 L-4.5 -3.5Z',mix(a.hair,[37,13,30],.68));
  c.restore();
  c.translate(0,(1-open)*.8);
  if(open<.24) {
    path(c,joy>.5?'M-5 1 Q0 -5 5 -1 L7 -1.6 Q5 .7 4.4 .5 Q0 -1.9 -5 1Z':
      'M-5 0 Q0 2 6 -1 Q2 3.5 -5 0Z',ink);
  } else {
    c.scale(1,open*(1+p.surprise*.35)*(wing?1.09:.92));
    c.fillStyle='#fff4e5';c.fill(aperture);
    c.save();c.clip(aperture);
    const gaze = -.42+p.facing*side*1.35;
    oval(c,gaze,-.48,2.92,3.8,ink);
    oval(c,gaze,.25,2.13,2.55,'#a44b2a');
    oval(c,gaze,-.85,1.93,2.74,ink);
    path(c,'M-6 0 Q0 -2.5 6 -.75 L6 -4 H-6Z','#35153865');
    oval(c,gaze-side*1.46,-.96,.76,.76,'#fff5d6');
    c.restore();
    path(c,'M-5.6 1.4 Q-2 -5.9 5.2 -3 L7.4 -3.9 L5.4 -1.3 Q-1 -3.5 -5.6 1.4Z',ink);
    if(wing)path(c,'M3.3 -2.6 L5.6 -4.7 L5.2 -2.8 L8.2 -3.1 L4.3 .4Z',ink);
    curve(c,'M3.9 .5 Q3 1.9 .8 2.3','#41172a',.63);
  }
  c.restore();
}

export function drawAvatarFace(c:AvatarContext,a:Avatar,p:AvatarPose) {
  c.save();c.translate(0,-69);
  const look=p.facing*7.2;
  const shadow=mix(a.skin,[110,18,43],.34);
  for(const side of [-1,1]){
    c.save();c.translate(side*20-p.facing*1.7,1.2);
    c.scale(side,1);
    path(c,'M-2 -4 Q6 -9 4 1 Q3 6 -2 6Z',a.skin,'#552336',1);
    curve(c,'M0 2 Q3 -3 .5 -2',shadow,1.4);
    c.restore();
  }
  // Shift the chin toward the leading cheek during a three-quarter turn.
  const jaw=look*.75;
  const face=new Path2D(`M-21 -6 C-21 -19 -12 -24 0 -24 Q23 -24 21 -3 L18.5 8
    Q18 12 ${jaw+3} 20.5 Q${jaw} 22.2 ${jaw-3} 20.5 Q-18 12 -18.5 8Z`);
  c.fillStyle=a.skin;c.fill(face);c.lineWidth=1.05;c.strokeStyle='#522037';c.stroke(face);
  if(p.back>=.999){c.restore();return;}
  c.clip(face);
  const profile=Math.min(1,Math.abs(p.facing)**4*.45+p.back);
  c.translate(p.facing*profile*11,0);
  c.scale(1-profile*.35,1);
  path(c,'M-22 0 L-22 -25 H23 V18 L3 24 Q18 11 16 3 L14 -6 Q9 -8 5 -14 Q-3 -5 -11 -6 L-17 -2 L-18 6Z',shadow);
  curve(c,'M-19 -2 Q-19 10 -14 12','#ffd88b99',1.7);
  drawEye(c,a,p,-1);drawEye(c,a,p,1);
  c.translate(look,0);
  if(a.style==='curly'||a.style==='short'){
    for(const side of [-1,1])for(const [x,y] of [[8,5],[11,4.3],[13,6],[9.7,6.5]])
      oval(c,side*x,y,.49,.48,'#69182a90');
  }
  c.scale(p.facing<0?-1:1,1);
  path(c,'M.2 1 L2 5.6 L-.9 6.8 L-2 6Z',shadow);
  curve(c,'M1 4 L2 5.6 L.6 6.2','#762937',.78);
  const joy=Math.max(p.celebrate,p.laugh,p.dance*.62,p.wave*.56,p.heart*.62);
  c.translate(-Math.abs(look)*.12,11);
  if(p.surprise>.32){
    oval(c,0,.4,2,2.5,'#542637');
  }else if(joy>.46){
    c.scale(1,.48+joy*.52);
    path(c,'M-6.7 -.7 Q0 .5 6.8 -2 C4.5 5.9 -3 6.5 -6.7 -.7Z','#461525',ink,.68);
    path(c,'M-5.4 -.3 Q0 .5 5.6 -1.35 Q3.5 2.2 -4 1Z','#fff4e9');
    path(c,'M-2.7 3 Q1 .9 3.4 2.25 Q.6 4.9 -2.7 3Z','#ef7461');
  }else{
    curve(c,p.think>.35||p.sleep>.5?'M-3 .3 Q0 -.7 3 -.2':'M-4.8 0 Q0 1.9 5.1 -1.5','#4b1623',1.16);
    curve(c,'M-1.5 2.6 L1 2.4',shadow,.92);
  }
  c.restore();
}
