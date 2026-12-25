import type { AvatarPose } from './AvatarMotion.ts';

// Local axes are right, down and forward. Keep the pose in 3D until the
// final projection so a limb can move behind the body as well as across it.
type Joint = { x:number; y:number; z:number };
const tau = Math.PI * 2;
const mix = (a:number,b:number,t:number) => a + (b-a)*t;
const smooth = (t:number) => t*t*(3-2*t);
export const strideLength = 152;
const contact = .23;

export function stepAt(phase:number,side:number) {
  const t = (phase/tau+(side<0?.5:0)+1)%1;
  const span = strideLength*contact/2;
  if(t<=contact){
    return {reach:span-strideLength*t,lift:0,pitch:0,load:Math.sin(Math.PI*t/contact)};
  }
  const swing = (t-contact)/(1-contact);
  const arc = Math.sin(swing*Math.PI);
  const roll = (s:number) => s*(1-s)**12;
  return {
    reach:span*(smooth(swing)*2-1)+strideLength*(1-contact)*(roll(1-swing)-roll(swing)),
    lift:arc*arc*(8.8+4.2*Math.sin(swing*tau)),
    pitch:.62*Math.sin(swing*tau)*arc,
    load:0,
  };
}

function project(point:Joint,angle:number) {
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const depth=-point.x*sin+point.z*cos;
  return {x:point.x*cos+point.z*sin,y:point.y+depth*.245,depth};
}

export function bodyPose(p:AvatarPose) {
  const walk=p.walk*(1-p.seat)*(1-.4*Math.abs(p.turn));
  const phase=p.phase-contact*Math.PI;
  const weight=Math.cos(phase)*walk;
  const impact=Math.cos(2*phase-.3)*walk;
  const dance=Math.sin(p.gestureTime/156)*p.dance;
  const beat=Math.sin(p.gestureTime/100)*p.laugh;
  const jump=Math.max(0,Math.sin(p.gestureTime/138-.45))**1.4*p.celebrate*(1-p.seat);
  const sway=weight*(1-Math.abs(p.facing)*.78)+dance*1.6;
  const twist=Math.sin(phase-.09)*walk;
  const relax=(1-p.walk)*(1-p.seat);
  const hipYaw=-.38*Math.sin(phase)*walk;
  const chestYaw=.27*twist;
  return {
    walk,dance,jump,weight,twist,hipYaw,chestYaw,
    hipX:(sway*2.65-relax*1.27)*Math.cos(p.hipAngle),
    hipY:-35+p.seat*15+Math.sin(p.seat*Math.PI)*3+impact*2.55-jump*9-Math.abs(dance)*2+beat*.65+Math.abs(p.turn)*1.8,
    shoulders:p.reach*p.facing*.105-p.sofa*.04-sway*.048*Math.cos(p.yaw)+p.lean+dance*.12+p.sleep*.07+relax*.034+p.turn*.042
      +p.facing*walk*.042*Math.sin(phase*2-.55),
    headX:-twist*1.12*Math.cos(p.yaw)+p.facing*impact*.56+p.turn*1.15,
    headTilt:p.reach*p.facing*.085+p.sofa*.07+.019*sway-p.lean*.47-dance*.075+p.think*.15+p.sleep*.18-relax*.046
      +p.facing*walk*.035*Math.sin(phase*2-.92),
    headY:p.breath*.42+Math.cos(phase*2-1.53)*walk*.97-beat*1.1+p.sleep*2,
  };
}
export type BodyPose=ReturnType<typeof bodyPose>;

export const legLength=17.8;

// Two equal links. The knee lies on the circle halfway between hip and
// ankle. Project the forward bend direction onto that circle's plane.
function solveLeg(hip:Joint,target:Joint,side:number) {
  const dx=target.x-hip.x,dy=target.y-hip.y,dz=target.z-hip.z;
  const distance=Math.hypot(dx,dy,dz)||1;
  const nx=dx/distance,ny=dy/distance,nz=dz/distance;
  const length=Math.min(distance,2*legLength);
  const dot=side*.13*nx+nz;
  const x=side*.13-nx*dot,y=-ny*dot,z=1-nz*dot;
  const bend=Math.sqrt(Math.max(0,legLength**2-(length/2)**2))/Math.hypot(x,y,z);
  const ankle={x:hip.x+nx*length,y:hip.y+ny*length,z:hip.z+nz*length};
  const knee={x:(hip.x+ankle.x)/2+x*bend,y:(hip.y+ankle.y)/2+y*bend,z:(hip.z+ankle.z)/2+z*bend};
  return {hip,knee,ankle};
}

export function legPose(p:AvatarPose,b:BodyPose,side:number) {
  const step=stepAt(p.phase,side);
  const shift=b.hipX*Math.cos(p.hipAngle);
  const hip={
    x:side*7.6*Math.cos(b.hipYaw)+shift,
    y:b.hipY+side*b.weight*.86,
    z:side*7.6*Math.sin(b.hipYaw),
  };
  const target={
    x:side*(9.3-b.walk*2.1+p.seat*2)+2.5*b.dance,
    y:-3-step.lift*b.walk-Math.max(0,side*b.dance)*4-b.jump*10,
    z:step.reach*b.walk+7*p.seat+p.sofa*(4+side*3),
  };
  const joints=solveLeg(hip,target,side);
  const root=project(hip,p.hipAngle),knee=project(joints.knee,p.hipAngle),foot=project(joints.ankle,p.hipAngle);
  const floor=-3+foot.depth*.245;
  return {
    joints,side,hipX:root.x,hipY:root.y,kneeX:knee.x,kneeY:knee.y,
    footX:foot.x,footY:foot.y,floor,lift:floor-foot.y,
    depth:(root.depth+knee.depth+foot.depth)/3,
    pitch:step.pitch*b.walk*Math.sin(p.hipAngle)+side*p.seat*.12,
  };
}

export const upperArm=12.8, forearm=12.6;

// The shoulder socket rotates with the rib cage. Compute the chain from
// segment angles so a wrist never pulls away from its elbow during a step.
export function armPose(p:AvatarPose,b:BodyPose,side:number) {
  const phase=p.phase-contact*Math.PI;
  const swing=side*Math.sin(phase-.03)*b.walk;
  const lag=side*Math.sin(phase-.35)*b.walk;
  const relax=(1-b.walk)*(side<0?1:.15);
  const shoulder={
    x:side*15.4*Math.cos(b.chestYaw),
    y:-42.5+side*b.weight*1.08+p.breath*.3,
    z:side*15.4*Math.sin(b.chestYaw),
  };
  const upperAngle=swing*.71-.17-relax*.18;
  const lowerAngle=lag*.72+.27+relax*.32+Math.max(0,lag)*.18;
  const upperOut=side*(.32+.15*relax+.025*p.breath);
  const lowerOut=-side*(.064+.34*relax+.14*lag);
  const next=(joint:Joint,angle:number,out:number,length:number)=>({
    x:joint.x+length*Math.sin(out),
    y:joint.y+length*Math.cos(out)*Math.cos(angle),
    z:joint.z+length*Math.cos(out)*Math.sin(angle),
  });
  const elbow=next(shoulder,upperAngle,upperOut,upperArm);
  const palm=next(elbow,lowerAngle,lowerOut,forearm);
  const root=project(shoulder,p.yaw),middle=project(elbow,p.yaw),end=project(palm,p.yaw);
  const sx=root.x,sy=root.y;
  let ex=middle.x,ey=middle.y,x=end.x,y=end.y;
  const raised=side===1?Math.max(p.raised,p.wave):0;
  const wave=raised*p.wave*Math.sin(p.gestureTime/137);
  const dance=p.dance*(.72+Math.sin(p.gestureTime/155+side)*.26);
  const lift=Math.max(raised,p.celebrate,dance);
  const special=side===1?Math.max(p.coffee,p.think):0;
  const contactWeight=side===(p.facing<-.5?-1:1)?p.reach:0;
  const gesture=Math.max(contactWeight,lift,special,p.clap,p.heart,p.seat);
  const reach=(amount:number,elbowX:number,elbowY:number,palmX:number,palmY:number)=>{
    ex=mix(ex,elbowX,amount);ey=mix(ey,elbowY,amount);
    x=mix(x,palmX,amount);y=mix(y,palmY,amount);
  };
  const out=side*Math.cos(p.yaw);
  reach(p.seat,sx+out*4,-30,out*8+p.facing*9,-21);
  reach(p.sofa,sx+out*5,-28,out*(10+side*3),-17+side*2);
  reach(p.heart,sx+out*3,-29,out*4+p.facing*15,-34);
  reach(p.clap,sx+out*2,-29,out*(6.6-3.9*Math.cos(p.gestureTime/90))+p.facing*18,-35);
  reach(special,out*16+p.facing*7,-29,out*(7-p.think*3)+p.facing*14,-43-p.think*3);
  reach(lift,sx+out*(11+wave*1.6)+p.facing*9,-39-p.celebrate*4,sx+out*(14+5*wave)+p.facing*20,-54-p.celebrate*6+wave*wave);
  reach(contactWeight,sx+17*p.facing+out*3,-29,26*p.facing+out*10,-32-7*p.back);
  const depth=mix(mix((root.depth*2+middle.depth+end.depth)/4,root.depth+Math.cos(p.yaw)*9,gesture),12,contactWeight);
  return {
    joints:{shoulder,elbow,palm},sx,sy,ex,ey,x,y,lift,depth,
    handScale:1+(1-gesture)*end.depth*.008,
    wrist:contactWeight*side*1.45+side*(.21+lift*2.92+special*2+p.clap*1.96+p.heart*1.78+wave*.51)
      -p.facing*lowerAngle*.73*(1-gesture)+p.breath*.05,
  };
}
export type ArmPose=ReturnType<typeof armPose>;
