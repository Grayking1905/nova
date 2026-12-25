import { reactions } from '../reactions.ts';
import { strideLength } from './AvatarStride.ts';
export type Facing = 'down' | 'up' | 'left' | 'right';
export const walkSpeed=264;
const angles={down:0,right:Math.PI/2,up:Math.PI,left:-Math.PI/2};
const shortest=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle));
export function orientation(yaw:number) {
  const facing=Math.sin(yaw),cos=Math.cos(yaw);
  // Only the narrow profile arc reveals the back of the head.
  const t=Math.min(1,Math.max(0,(.035-cos)/.57));
  return {facing:Math.abs(facing)<1e-8?0:facing,back:t*t*(3-2*t)};
}
export type AvatarPose = {
  yaw:number;hipAngle:number;headAngle:number;turn:number;
  dance:number;laugh:number;think:number;coffee:number;heart:number;surprise:number;sleep:number;
  phase:number; walk:number; seat:number; sofa:number; watering:number; reach:number; raised:number; wave:number; clap:number; celebrate:number;
  facing:number; back:number; gestureTime:number; blink:number; breath:number; lean:number; hairSway:number;
};
export type MotionInput = { x:number; y:number; moving:boolean; direction:Facing; seated:boolean; sofa?:boolean; actionAge?:number; watering?:boolean; hand?:boolean; reaction?:string; reactionAge?:number };
export type AvatarMotion = { x:number; y:number; time:number; seed:number; momentum:number; heading?:number; direction?:Facing; pose:AvatarPose };

export function createAvatarMotion(id:string,x=0,y=0):AvatarMotion {
  const seed=[...id].reduce((value,char)=>(value*31+char.charCodeAt(0))>>>0,7)%5200;
  return {x,y,time:-1,seed,momentum:0,pose:{yaw:0,hipAngle:0,headAngle:0,turn:0,dance:0,laugh:0,think:0,coffee:0,heart:0,surprise:0,sleep:0,phase:seed/5200*Math.PI*2,walk:0,seat:0,sofa:0,watering:0,reach:0,raised:0,wave:0,clap:0,celebrate:0,facing:0,back:0,gestureTime:0,blink:0,breath:0,lean:0,hairSway:0}};
}

const approach=(value:number,target:number,speed:number,dt:number)=>value+(target-value)*(1-Math.exp(-speed*dt));

export function advanceAvatarMotion(state:AvatarMotion,input:MotionInput,time:number,reducedMotion=false):AvatarPose {
  const dt=state.time<0?0:Math.max(0,Math.min(.05,(time-state.time)/1000));
  const distance=Math.hypot(input.x-state.x,input.y-state.y);
  const walking=input.moving&&!input.seated&&distance>.015&&distance<80;
  const reactionAge=input.reactionAge??Infinity;
  const reacting=reactionAge>=0&&reactionAge<2400;
  const motion=reacting?reactions.find(reaction=>reaction.emoji===input.reaction)?.motion:undefined;
  const wave=reacting&&motion==='wave',clap=reacting&&motion==='clap',celebrate=reacting&&motion==='celebrate';
  const p=state.pose;
  const lateral=input.x-state.x,vertical=input.y-state.y;
  const along=lateral*Math.sin(angles[input.direction])+vertical*Math.cos(angles[input.direction]);
  // Hold the last diagonal heading at rest. Network snapshots only carry
  // cardinal directions, so use the actual approach vector when available.
  if(walking&&along>distance*.5)state.heading=Math.atan2(lateral,vertical);
  else if(input.direction!==state.direction||distance>=80||input.seated)state.heading=angles[input.direction];
  state.direction=input.direction;
  const goal=state.heading??angles[input.direction];
  // Follow one continuous arc even on a full reversal. The gaze leads the
  // chest and the pelvis follows, keeping both halves on the same turn.
  if(reducedMotion||state.time<0||distance>=80){
    p.yaw=p.headAngle=p.hipAngle=goal;
    p.turn=0;
  }else{
    const delta=shortest(goal-p.yaw);
    const limit=dt*14;
    const rotation=Math.max(-limit,Math.min(limit,delta*(1-Math.exp(-dt*17))));
    p.yaw+=rotation;
    p.turn=approach(p.turn,limit?rotation/limit:0,19,dt);
    const lead= Math.max(-.39,Math.min(.39,(delta-rotation)*.5));
    p.headAngle=p.yaw+approach(shortest(p.headAngle-p.yaw+rotation),lead,24,dt);
    p.hipAngle=p.yaw+Math.max(-.42,Math.min(.42,shortest(p.hipAngle-p.yaw)*Math.exp(-dt*21)));
  }
  Object.assign(p,orientation(p.yaw));
  if(walking&&!reducedMotion)p.phase=(p.phase+distance/strideLength*Math.PI*2)%(Math.PI*2);
  const drive=walking && dt ? Math.max(-1,Math.min(1,(input.x-state.x)/(dt*300))) : 0;
  state.momentum=reducedMotion?0:approach(state.momentum,drive,11,dt);
  const blend=(key:'dance'|'laugh'|'think'|'coffee'|'heart'|'surprise'|'sleep'|'walk'|'seat'|'sofa'|'raised'|'wave'|'clap'|'celebrate',target:number,speed=13)=>{
    p[key]=reducedMotion?target:approach(p[key],target,speed,dt||1/60);
  };
  blend('walk',reducedMotion?0:Number(walking),walking?16:20);
  blend('seat',Number(input.seated),input.seated?8:14);
  blend('sofa',Number(input.seated&&input.sofa),input.seated?8:14);
  // Ease into contact, hold through the switch click, then withdraw the hand.
  const age=input.actionAge??Infinity;
  const t=Math.max(0,Math.min(1,age/300,(850-age)/440));
  p.reach=reducedMotion?0:input.moving||input.seated?approach(p.reach,0,18,dt):t*t*(3-2*t);
  p.watering=input.watering?p.reach:0;
  blend('raised',Number(!!input.hand),10);
  blend('wave',Number(wave),14);blend('clap',Number(clap),14);blend('celebrate',Number(celebrate),12);
  for(const gesture of ['dance','laugh','think','coffee','heart','surprise','sleep'] as const)blend(gesture,Number(motion===gesture),12);
  p.gestureTime=reducedMotion?0:reacting?reactionAge:p.gestureTime+dt*1000;
  const idleTime=time+state.seed;
  const blinkTime=((idleTime%5200)+5200)%5200;
  p.blink=reducedMotion?0:blinkTime<145?Math.sin(blinkTime/145*Math.PI):0;
  p.breath=reducedMotion?0:Math.sin(idleTime/655)*.91*(1-p.walk);
  p.lean=reducedMotion?0:state.momentum*.085 + (drive-state.momentum)*.055 + Math.sin(idleTime/1450)*.013*(1-p.walk);
  p.hairSway=reducedMotion?0:state.momentum*.075 + Math.sin(p.phase-1.25)*p.walk*.085 + Math.sin(idleTime/1200)*.025-p.turn*.115;
  state.x=input.x;state.y=input.y;state.time=time;
  return p;
}
