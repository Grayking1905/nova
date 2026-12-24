import { useEffect, useRef } from 'react';
import type { Avatar } from '../types';
import { drawAvatar } from '../world/draw';
import { createAvatarMotion, advanceAvatarMotion, walkSpeed } from '../world/components/AvatarMotion';
import type { Facing } from '../world/components/AvatarMotion';
export type AvatarPreviewMode='idle'|'walk'|'turn'|'sit'|'wave'|'dance'|'laugh'|'coffee'|'think'|'celebrate'|'heart'|'surprise'|'sleep'|'clap';

export function AvatarPreview({avatar,size=170,mode='idle',portrait=false,still=false}:{avatar:Avatar;size?:number;mode?:AvatarPreviewMode;portrait?:boolean;still?:boolean}) {
  const portraitKey = still ? JSON.stringify([avatar.name, avatar.skin, avatar.hair, avatar.shirt, avatar.style, avatar.outfit, avatar.accessory, avatar.pants, avatar.shoes]) : null;
  const ref=useRef<HTMLCanvasElement>(null),current=useRef({avatar,mode,portrait});
  useEffect(()=>{current.current={avatar,mode,portrait};},[avatar,mode,portrait]);
  useEffect(()=>{
    const canvas=ref.current!,c=canvas.getContext('2d')!;
    const motion=createAvatarMotion(current.current.avatar.name||'nova-preview');const preference=window.matchMedia('(prefers-reduced-motion: reduce)');let reduced=still||preference.matches;
    const onPreference=()=>{reduced=still||preference.matches;};preference.addEventListener('change',onPreference);
    let animation=0,last=0,start=0,x=0;
    const frame=(now:number)=>{
      if(!start)start=now;const props=current.current,dt=last?Math.min((now-last)/1000,.05):0;last=now;
      if(props.mode==='walk')x+=dt*walkSpeed;
      const directions:Facing[]=['down','right','up','left'];
      const direction=props.mode==='walk'?'right':props.mode==='turn'?(reduced?'right':directions[Math.floor((now-start)/1250)%4]):'down';
      const gestures:Record<string,string>={wave:'👋',dance:'💃',laugh:'😂',coffee:'☕',think:'🤔',celebrate:'🎉',heart:'💜',surprise:'😮',sleep:'😴',clap:'👏'};
      const pose=advanceAvatarMotion(motion,{x,y:0,moving:props.mode==='walk',direction,seated:props.mode==='sit',reaction:gestures[props.mode]||'',reactionAge:(now-start)%3400},now,reduced);
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,320,320);c.save();
      if(props.portrait){c.translate(160,490);c.scale(4.12,4.12);}else{c.translate(160,283);c.scale(2.15,2.15);}
      drawAvatar(c,props.avatar,0,0,{pose,tick:reduced?0:now,selected:!props.portrait,reducedMotion:reduced});c.restore();if(!still)animation=requestAnimationFrame(frame);
    };
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(animation);
      if(entry.isIntersecting)animation=requestAnimationFrame(frame);
    });
    observer.observe(canvas);
    return()=>{observer.disconnect();cancelAnimationFrame(animation);preference.removeEventListener('change',onPreference);};
  },[still, portraitKey]);
  return <canvas ref={ref} width={320} height={320} style={{width:size,height:size}} aria-label={`${avatar.name||'Your'}'s custom avatar · ${mode}`}/>;
}
