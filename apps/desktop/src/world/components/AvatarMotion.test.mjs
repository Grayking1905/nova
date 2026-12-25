import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAvatarMotion, advanceAvatarMotion, walkSpeed } from './AvatarMotion.ts';
import { armPose, bodyPose, stepAt, strideLength, legPose, upperArm, forearm, legLength } from './AvatarStride.ts';
import { characterPresets, hairstyles, outfits, accessories } from '../avatarOptions.ts';

const input={x:0,y:0,moving:false,direction:'down',seated:false};
function walk(fps){const state=createAvatarMotion('walker');advanceAvatarMotion(state,input,0);for(let frame=1;frame<=fps;frame++)advanceAvatarMotion(state,{...input,moving:true,x:340*frame/fps},frame*1000/fps);return state;}

test('all six named looks use supported wardrobe choices',()=>{
  assert.equal(new Set(characterPresets.map(a=>a.label)).size,6);
  for(const a of characterPresets){
    assert.ok(hairstyles.includes(a.style)&&outfits.includes(a.outfit)&&accessories.includes(a.accessory));
  }
});

test('sofa settling and switch contact ease out and respect reduced motion',()=>{
  const state=createAvatarMotion('visitor');
  const input={x:0,y:0,direction:'down',seated:true,sofa:true,moving:false};
  for(let t=0;t<=800;t+=16)advanceAvatarMotion(state,input,t);
  assert.ok(state.pose.sofa>.99);
  const standing={...input,seated:false,direction:'right'};
  for(let t=0;t<=900;t+=15){
    const pose=advanceAvatarMotion(state,{...standing,actionAge:t},816+t);
    if(t===330)assert.ok(armPose(pose,bodyPose(pose),1).x>25);
  }
  assert.equal(state.pose.reach,0);
  assert.ok(state.pose.sofa<.01);
  for(let i=1;i<=24;i++)advanceAvatarMotion(state,{...standing,direction:'left',actionAge:i*15},1716+i*15);
  assert.ok(armPose(state.pose,bodyPose(state.pose),-1).x< -25);
  assert.equal(advanceAvatarMotion(state,{...standing,actionAge:330},2100,true).reach,0);
});

test('a reversal passes through profile with a leading gaze and trailing hips',()=>{
  const state=createAvatarMotion('turn');
  advanceAvatarMotion(state,input,0);
  let profile=false,previous=0;
  for(let i=1;i<=60;i++){
    const p=advanceAvatarMotion(state,{...input,direction:'up'},i*1000/60);
    assert.ok(p.yaw>=previous && p.yaw-previous<.24);
    assert.ok(p.headAngle>=p.yaw-1e-6 && p.hipAngle<=p.yaw+1e-6);
    if(Math.abs(p.facing)>.98)profile=true;
    if(!profile)assert.equal(p.back,0);
    previous=p.yaw;
  }
  assert.ok(profile);
  assert.equal(state.pose.back,1);
  assert.ok(Math.abs(previous-Math.PI)<1e-5);
});

function checkSegment(a,b,length){
  const distance=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  assert.ok(Math.abs(distance-length)<1e-6);
}
for(const {label} of characterPresets){
  test(label+' keeps joint lengths and head travel bounded through a workplace circuit',()=>{
    const state=createAvatarMotion(label);
    let x=0,y=0,t=0,lastHead;
    advanceAvatarMotion(state,input,0);
    for(const [direction,dx,dy] of [['right',1,0],['up',0,-1],['left',-1,0],['down',0,1],['up',0,-1]]){
      const heights=[];
      for(let frame=0;frame<60;frame++){
        x+=dx*walkSpeed/60;y+=dy*walkSpeed/60;t+=1000/60;
        const p=advanceAvatarMotion(state,{...input,x,y,direction,moving:true},t);
        const b=bodyPose(p);
        const head=b.hipY+b.headY;
        if(lastHead!==undefined)assert.ok(Math.abs(head-lastHead)<2.4);
        if(frame>=30)heights.push(head);
        lastHead=head;
        for(const side of [-1,1]){
          const {hip,knee,ankle}=legPose(p,b,side).joints;
          const {shoulder,elbow,palm}=armPose(p,b,side).joints;
          checkSegment(hip,knee,legLength);checkSegment(knee,ankle,legLength);
          checkSegment(shoulder,elbow,upperArm);checkSegment(elbow,palm,forearm);
        }
      }
      assert.ok(Math.max(...heights)-Math.min(...heights)>4);
    }
  });
}

test('a planted shoe stays fixed on the floor and the opposite knee lifts',()=>{
  const tau=2*Math.PI;
  const start=stepAt(0,1);
  for(let i=1;i<=20;i++){
    const t=i/100;
    const planted=stepAt(tau*t,1);
    assert.equal(planted.lift,0);
    assert.ok(Math.abs(planted.reach+t*strideLength-start.reach)<1e-8);
    assert.ok(stepAt(tau*t,-1).lift>0);
  }
  for(const t of [0,.25,.5,.75,1]){
    const before=stepAt((t-1e-6)*tau,1),after=stepAt((t+1e-6)*tau,1);
    assert.ok(Math.abs(before.reach-after.reach)<.001);
    assert.ok(Math.abs(before.lift-after.lift)<.001);
  }
});

test('the wrist trails the elbow and swings opposite the same-side foot',()=>{
  const p={...createAvatarMotion('stride').pose,walk:1,facing:1,yaw:Math.PI/2,phase:0};
  const start=armPose(p,bodyPose(p),1);
  assert.ok(stepAt(0,1).reach>0 && start.x<start.sx);
  p.phase=1.56;
  const rising=armPose(p,bodyPose(p),1);
  p.phase=Math.PI;
  const finish=armPose(p,bodyPose(p),1);
  assert.ok(finish.x>finish.sx && stepAt(p.phase,1).reach<0);
  assert.ok((rising.ex-start.ex)/(finish.ex-start.ex)>(rising.x-start.x)/(finish.x-start.x));
});

test('a wave keeps the resting wrist calm and reduced motion prevents jumping',()=>{
  const p={...createAvatarMotion('wave').pose,wave:1};
  const pose=bodyPose(p),left=armPose(p,pose,-1),right=armPose(p,pose,1);
  p.gestureTime=200;
  assert.deepEqual(armPose(p,pose,-1),left);
  assert.notEqual(armPose(p,pose,1).wrist,right.wrist);
  p.celebrate=1;
  assert.ok(bodyPose(p).jump>0);
  p.seat=1;
  assert.equal(bodyPose(p).jump,0);
  const calm=advanceAvatarMotion(createAvatarMotion('calm'),{...input,reaction:'🎉',reactionAge:200},200,true);
  assert.equal(calm.celebrate,1);
  assert.equal(bodyPose(calm).jump,0);
});

test('footsteps follow traveled distance at different frame rates',()=>{
  const a=walk(60),b=walk(30);assert.ok(Math.abs(a.pose.phase-b.pose.phase)<1e-8);assert.ok(a.pose.walk>.99);assert.ok(b.pose.walk>.99);
});

test('a blocked or stopped avatar settles without running in place',()=>{
  const state=walk(60),phase=state.pose.phase;
  for(let frame=1;frame<=30;frame++)advanceAvatarMotion(state,{...input,x:340,moving:true},1000+frame*1000/60);
  assert.equal(state.pose.phase,phase);assert.ok(state.pose.walk<.001);
  advanceAvatarMotion(state,{...input,x:1500,moving:true},1520);assert.equal(state.pose.phase,phase,'a teleport is not a stride');
});

test('turning, sitting, and gestures ease between bounded poses',()=>{
  const state=createAvatarMotion('guest');advanceAvatarMotion(state,input,0);
  const first=advanceAvatarMotion(state,{...input,direction:'right',seated:true,hand:true,reaction:'👋',reactionAge:0},16);
  assert.ok(first.facing>0&&first.facing<1);assert.ok(first.seat>0&&first.seat<1);assert.ok(first.wave>0&&first.wave<1);
  for(let frame=2;frame<=60;frame++)advanceAvatarMotion(state,{...input,direction:'right',seated:true,hand:true,reaction:'👋',reactionAge:frame*16},frame*16);
  assert.ok(state.pose.seat>.99);assert.ok(state.pose.raised>.99);assert.ok(state.pose.wave>.99);
  for(let frame=61;frame<=120;frame++)advanceAvatarMotion(state,{...input,direction:'left',reaction:'👋',reactionAge:4000},frame*16);
  assert.ok(state.pose.facing<-.99);assert.ok(state.pose.seat<.001);assert.ok(state.pose.wave<.001);assert.ok(state.pose.raised<.001);
});

test('reduced motion preserves pose and direction without idle or stride motion',()=>{
  const state=createAvatarMotion('accessible');const phase=state.pose.phase;
  const p=advanceAvatarMotion(state,{...input,x:10,moving:true,direction:'up',seated:true,hand:true,reaction:'👋',reactionAge:0},1000,true);
  assert.equal(p.phase,phase);assert.equal(p.walk,0);assert.equal(p.seat,1);assert.equal(p.raised,1);assert.equal(p.back,1);
  for(const key of ['blink','breath','lean','hairSway','gestureTime'])assert.equal(p[key],0);
});

test('new gestures ease out after a reaction and retain calm poses with reduced motion',()=>{
  for(const [reaction,key] of [['💃','dance'],['😂','laugh'],['☕','coffee'],['🤔','think'],['❤️','heart'],['😮','surprise'],['😴','sleep']]){
    const state=createAvatarMotion(reaction);advanceAvatarMotion(state,input,0);
    for(let frame=1;frame<=30;frame++)advanceAvatarMotion(state,{...input,reaction,reactionAge:frame*16},frame*16);
    assert.ok(state.pose[key]>.99,`${key} reaches its pose`);
    for(let frame=31;frame<=90;frame++)advanceAvatarMotion(state,{...input,reaction,reactionAge:4000},frame*16);
    assert.ok(state.pose[key]<.001,`${key} settles when finished`);
    const reduced=advanceAvatarMotion(state,{...input,reaction,reactionAge:100},2000,true);assert.equal(reduced[key],1);assert.equal(reduced.gestureTime,0);
  }
});
