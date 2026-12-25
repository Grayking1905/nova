import type { Zone } from '../map';
import type { Context } from './primitives';
import { cream, gold, pink, mint, ring, star } from './Materials';
import { line, oval, rect } from './primitives';

// Draw below the avatars and props, in the same local coordinates as RoomDecor.
export function drawRoomAtmosphere(c:Context,z:Zone,tick:number) {
  const t=tick/1000;
  c.save(); c.translate(z.x,z.y);
  switch(z.id) {
    case 'garden':
      for(let i=0;i<4;i++){
        const phase=t*.68+i*2.6;
        const x=(i%2?880:164)+69*Math.cos(phase)+18*Math.sin(phase*2);
        const y=(i<2?174:493)+44*Math.sin(phase*1.55)+6*Math.cos(phase*4);
        const wing=.17+.83*Math.abs(Math.cos(t*9+i));
        oval(c,x+5,y+20,7,3,'#20513427');
        c.save();c.translate(x,y);c.rotate(-.66*Math.sin(phase));
        for(const d of [-1,1]){
          line(c,0,-4,d*3,-8,'#534150',1);
          c.save();c.scale(d*wing,1);
          oval(c,5,-4,5.7,8,'#563d50',.64);
          oval(c,5,4,5,6,'#563d50',-.55);
          oval(c,4.5,-4,4,6,i%2?pink:gold,.64);
          oval(c,4.5,4,3.5,4.5,i%2?cream:'#dc895d',-.55);
          oval(c,8,-7,1.4,1.4,cream);
          c.restore();
        }
        line(c,0,-5,0,6,'#513e47',2);
        c.restore();
      }
      break;
    case 'meeting':
      for(const side of [-1,1]){
        const a=t*.27*side+(side===1?0:Math.PI);
        c.save(); c.translate(530,400); c.rotate(side*.28);
        const x=313*Math.cos(a), y=132*Math.sin(a);
        for(let j=1;j<18;j++){
          const angle=a-j*.01*side;
          c.globalAlpha=(1-j/18)*.45;
          oval(c,313*Math.cos(angle),132*Math.sin(angle),4-j*.2,4-j*.2,cream);
        }
        c.globalAlpha=1;
        oval(c,x,y,12,12,'#ffffff30');oval(c,x,y,6,6,side===1?pink:mint);
        ring(c,x,y,7,7,cream,1.5);
        c.restore();
      }
      break;
    case 'stage':
      for(const d of [-1,1]){
        const x=530+d*265;
        const cx=530+d*(99+Math.cos(t*.63)*93);
        c.save();c.translate(x,64);c.rotate(-Math.atan2(cx-x,164));
        rect(c,-13,-11,26,25,6,'#393746');
        rect(c,-15,6,30,9,4,'#615971');
        oval(c,0,14,13,4,cream);c.restore();
        const glow=c.createLinearGradient(x,73,cx,238);
        glow.addColorStop(0,'#fff0bf66');glow.addColorStop(1,'#fffbea1a');
        c.beginPath();c.moveTo(x-6,73);c.lineTo(x+6,73);
        c.lineTo(cx+53,228);c.lineTo(cx-53,228);c.fillStyle=glow;c.fill();
        oval(c,cx,228,53,12,'#fff9b94a');
        for(let i=0;i<12;i++){
          const dist=(i*.71+t*.08)%1;
          c.globalAlpha=Math.sin(dist*Math.PI)*.7;
          oval(c,x+(cx-x)*dist+dist*36*Math.sin(i*27+t),78+dist*148,1.6,1.6,cream);
        }
        c.globalAlpha=1;
      }
      break;
    case 'hub':
      for(const x of [303,757]){
        c.save(); c.translate(x,232); c.rotate(t*.34);
        star(c,0,0,12,gold);c.restore();
        oval(c,x+49*Math.cos(t*.8),232+49*Math.sin(t*.8),5,5,cream);
      }
      break;
    case 'sprint':
      for(let i=0;i<2;i++){
        const x=275+(t*65+i*230)%500;
        rect(c,x,307+i*184,12,4,2,cream);
      }
      break;
    case 'library':
      for(let i=0;i<18;i++){
        const phase=t*.42+i*7;
        const x=(i%2?138:675)+(i*17)%195+Math.cos(phase)*15;
        const y=60+(i*43+t*9)%183;
        c.globalAlpha=Math.sin((y-60)/183*Math.PI)*.85;
        oval(c,x,y,2,2,cream);
      }
      break;
  }
  c.restore();
}
