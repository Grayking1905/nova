import { drawAvatarAccessories } from './AvatarAccessories';
import { drawAvatarReactionEffects } from './AvatarReactionEffects';
import type { Avatar } from '../../types';
import { createAvatarMotion, orientation } from './AvatarMotion';
import type { AvatarPose, Facing } from './AvatarMotion';
import { armPose, bodyPose } from './AvatarStride';
import { drawAvatarLegs, drawAvatarArm, drawAvatarTorso } from './AvatarBody';
import { drawAvatarFace } from './AvatarFace';
import { drawHairBack, drawHairFront } from './AvatarHair';
import { oval } from './AvatarPaint';

export type AvatarDrawOptions = { moving?:boolean; direction?:Facing; tick?:number; selected?:boolean; seated?:boolean; hand?:boolean; reducedMotion?:boolean; pose?:AvatarPose };
export const AVATAR_HEIGHT=114;

function simplePose(o: AvatarDrawOptions) {
  const p=createAvatarMotion('preview').pose;
  const tick=o.reducedMotion?0:o.tick||0;
  p.walk=Number(!!o.moving&&!o.reducedMotion&&!o.seated);
  p.phase=tick/90;p.seat=Number(!!o.seated);p.raised=Number(!!o.hand);
  p.facing=o.direction==='left'?-1:o.direction==='right'?1:0;
  p.back=Number(o.direction==='up');
  p.yaw=p.hipAngle=p.headAngle=p.back?Math.PI:p.facing*Math.PI/2;
  p.breath=Math.sin(tick/655)*.75;
  return p;
}

export function drawAvatar(c:CanvasRenderingContext2D,a:Avatar,x:number,y:number,o:AvatarDrawOptions={}) {
  const p=o.pose||simplePose(o);
  const body=bodyPose(p);
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  c.save();c.translate(5+body.hipX*.6,2);c.rotate(-.16);c.scale(1.26,.45);
  const shadow=c.createRadialGradient(0,0,0,0,0,28);
  shadow.addColorStop(0,'#20182e81');shadow.addColorStop(.68,'#1f193347');shadow.addColorStop(1,'#20193500');
  c.globalAlpha=1-body.jump*.48;
  oval(c,0,0,28,28,shadow);c.restore();
  if(o.selected){
    oval(c,0,5,29,11,'#ad94da18');c.beginPath();c.ellipse(0,5,28,10.5,0,0,Math.PI*2);c.strokeStyle='#ac8bdcbb';c.lineWidth=2;c.stroke();
    oval(c,-19,11,2.3,1.3,'#e9d8fa');oval(c,19,11,2.3,1.3,'#e9d8fa');
  }
  drawAvatarLegs(c,p,a,body);
  // The pelvis carries the weight. Spine and head counterbalance the planted leg.
  c.translate(body.hipX,body.hipY);
  c.rotate(body.shoulders);
  c.scale(1.03+p.breath*.009,1.09-p.breath*.013);
  c.translate(0,23);
  const neck=()=>{
    c.translate(body.headX,-49+body.headY);c.rotate(body.headTilt);
    c.scale(.789,.772);c.translate(0,48);
  };
  const head={...p,...orientation(p.headAngle+body.twist*.06)};
  c.save();neck();drawHairBack(c,a,head);c.restore();
  const arms=[-1,1].map(side=>({side,arm:armPose(p,body,side)})).sort((a,b)=>a.arm.depth-b.arm.depth);
  const behind=(arm:typeof arms[number]['arm'])=>arm.depth< -3.2;
  for(const {side,arm} of arms)if(behind(arm))drawAvatarArm(c,a,p,arm,side);
  drawAvatarTorso(c,a,p,body);
  c.save();neck();
  drawAvatarFace(c,a,head);
  drawHairFront(c,a,head);
  drawAvatarAccessories(c,a,head);
  c.restore();
  for(const {side,arm} of arms)if(!behind(arm))drawAvatarArm(c,a,p,arm,side);
  const hand=arms.find(({side})=>side===(p.watering&&p.facing<-.5?-1:1))!.arm;
  drawAvatarReactionEffects(c,p,!!o.reducedMotion,hand);
  c.restore();
}
