import { drawRoomAtmosphere } from './RoomAtmosphere';
import { drawComponentFeedback } from './ComponentFeedback';
import { fixtures, zones, fixtureDepth } from '../map';
import type { Fixture } from '../map';
import type { Player, WorldInteraction } from '../../types';
import type { ComponentFrame } from './animation';
import { componentModels, drawFixture } from './index';
import { drawPlayerLabel } from './PlayerLabel';
import { drawAvatar } from './Avatar';
import { createAvatarMotion, advanceAvatarMotion } from './AvatarMotion';
import type { AvatarMotion } from './AvatarMotion';

export function createScene() {
  // Cache each illustration once; only small motion overlays are painted each frame.
  const byId=new Map(fixtures.map(f=>[f.id,f]));
  const sprites=new Map<string,HTMLCanvasElement>();
  const levels=new Map<string,number>();
  let previousTick=0;
  const avatarMotions=new Map<string,AvatarMotion>();
  for(const f of fixtures){const sprite=document.createElement('canvas');sprite.width=f.w+80;sprite.height=f.h+110;const c=sprite.getContext('2d')!;c.lineCap='round';c.lineJoin='round';c.translate(40,55);drawFixture(c,{...f,x:0,y:0});sprites.set(f.id,sprite);}
  return {
    draw(c:CanvasRenderingContext2D,players:Player[],selfId:string,tick:number,interactions:WorldInteraction[],states:Record<string,boolean>,reducedMotion:boolean,bounds:{left:number;top:number;right:number;bottom:number},bubble:(id:string)=>string|undefined) {
      const now=Date.now();
      for(const z of zones) {
        if(z.x+z.w>bounds.left && z.y+z.h>bounds.top && z.x<bounds.right && z.y<bounds.bottom)
          drawRoomAtmosphere(c,z,reducedMotion?0:tick);
      }
      const dt=Math.min(100,Math.max(0,tick-previousTick));
      previousTick=tick;
      for(const id of avatarMotions.keys())if(!players.some(p=>p.id===id))avatarMotions.delete(id);
      const visible=fixtures.filter(f=>f.x+f.w+106>bounds.left&&f.y+f.h+75>bounds.top&&f.x-106<bounds.right&&f.y-100<bounds.bottom);
      const layers:({kind:'fixture';f:Fixture;depth:number}|{kind:'player';p:Player;depth:number})[]=[...visible.map(f=>({kind:'fixture' as const,f,depth:fixtureDepth(f)})),...players.map(p=>({kind:'player' as const,p,depth:p.y}))];
      layers.sort((a,b)=>a.depth-b.depth);
      for(const layer of layers) {
        if(layer.kind==='player'){
          const p=layer.p;let motion=avatarMotions.get(p.id);if(!motion){motion=createAvatarMotion(p.id,p.x,p.y);avatarMotions.set(p.id,motion);}
          const sofa=!!p.seatId&&byId.get(p.seatId)?.type==='sofa';
          const event=interactions.findLast(e=>e.playerId===p.id&&now-e.startedAt<1150);
          const object=event&&byId.get(event.fixtureId);
          const reaching=object&&!p.seated&&!p.moving&&['lamp','plant','shelf','fountain','table','desk','board','arcade','coffee'].includes(object.type);
          const direction=reaching?(p.x<object.x?'right':p.x>object.x+object.w?'left':p.y>object.y+object.h?'up':'down'):p.direction;
          const pose=advanceAvatarMotion(motion,{...p,direction,sofa,actionAge:reaching?now-event.startedAt:undefined,watering:object?.type==='plant'&&!!reaching,reactionAge:now-p.reactionAt},tick,reducedMotion);
          drawAvatar(c,p,p.x,p.y-26*pose.sofa,{pose,tick:reducedMotion?0:tick,selected:p.id===selfId,reducedMotion});continue;
        }
        const f=layer.f,model=componentModels[f.type];
        const event=interactions.findLast(event=>event.fixtureId===f.id&&now-event.startedAt<2400);
        const near=players.some(p=>Math.hypot(p.x-f.x-f.w/2,p.y-f.y-f.h/2)<150);
        let openness=0;
        if(f.type==='door'||f.type==='lamp'){
          const target=Number(f.type==='lamp'?states[f.id]!==false:near||!!event);
          const old=levels.get(f.id)??target;
          const waiting=f.type==='lamp'&&event&&now-event.startedAt<300;
          openness=reducedMotion?target:waiting?old:target+(old-target)*Math.exp(-dt/145);
          levels.set(f.id,openness);
        }
        const frame:ComponentFrame={tick,progress:event?Math.max(0,Math.min(1,(now-event.startedAt)/2400)):1,active:!!event,occupied:players.some(p=>p.seatId===f.id),on:states[f.id]!==false,reducedMotion,nearby:near,openness};
        const pose=model.pose?.(frame)||{};
        c.save();
        // Keep a walking avatar legible when passing through low, non-solid seats.
        if(f.type==='chair'&&!frame.occupied&&players.some(p=>Math.abs(p.x-f.x-f.w/2)<42&&p.y>=f.y-15&&p.y<layer.depth)){
          c.globalAlpha=.48;
        }
        c.lineCap="round";c.lineJoin="round";c.translate(f.x+f.w/2,f.y+f.h/2+(pose.y||0));c.rotate(pose.angle||0);c.scale(pose.scale||1,pose.scale||1);c.drawImage(sprites.get(f.id)!,-f.w/2-40,-f.h/2-55);
        c.translate(-f.x-f.w/2,-f.y-f.h/2);
        model.animate?.(c,f,frame);
        c.restore();
        drawComponentFeedback(c,f,frame);
      }
      for(const player of players)drawPlayerLabel(c,{...player,y:player.y-26*(avatarMotions.get(player.id)?.pose.sofa??0)},player.id===selfId,tick,bubble(player.id));
    },
    dispose(){for(const sprite of sprites.values()){sprite.width=0;sprite.height=0;}sprites.clear();levels.clear();avatarMotions.clear();},
  };
}
