import { drawOutfitBack, drawOutfitDetails } from './AvatarOutfit';
import type { Avatar } from '../../types';
import type { AvatarPose } from './AvatarMotion';
import type { BodyPose, ArmPose } from './AvatarStride';
import { legPose } from './AvatarStride';
import type { AvatarContext } from './AvatarPaint';
import { capsule, curve, mix, oval, path } from './AvatarPaint';

const ink='#291934';

function roundedFabric(c:AvatarContext,x:number,y:number,jx:number,jy:number,r:number) {
  const cx=(x+jx)/2,cy=(y+jy)/2;
  const along=c.createLinearGradient(cx-r,cy-r*.26,cx+r,cy+r*.26);
  along.addColorStop(0,'#15092f38');
  along.addColorStop(.22,'#ffc97947');
  along.addColorStop(.5,'#fff1ab08');
  along.addColorStop(1,'#12082769');
  return along;
}

// A continuous fabric outline through the joint, with a soft cap at the
// shoulder or hip and a narrower opening around the cuff.
function fabric(c:AvatarContext,x:number,y:number,jx:number,jy:number,endX:number,endY:number,
  top:number,bend:number,hem:number,color:string) {
  const upper=Math.atan2(jy-y,jx-x)-Math.PI/2;
  const lower=Math.atan2(endY-jy,endX-jx)-Math.PI/2;
  const ux=Math.cos(upper),uy=Math.sin(upper),lx=Math.cos(lower),ly=Math.sin(lower);
  const d=Math.hypot(ux+lx,uy+ly)||1;
  const mx=(ux+lx)/d,my=(uy+ly)/d;
  const edge=(side:number)=>{
    const a=x+side*top*ux,b=y+side*top*uy;
    const m=jx+side*bend*mx,n=jy+side*bend*my;
    const e=endX+side*hem*lx,f=endY+side*hem*ly;
    return {a,b,m,n,e,f,i:(m+a)/2,j:(n+b)/2,k:(m+e)/2,l:(n+f)/2};
  };
  const r=edge(1),s=edge(-1);
  const outline=new Path2D(`M${s.a} ${s.b}
    C${s.a+uy*top*1.28} ${s.b-ux*top*1.28} ${r.a+uy*top*1.28} ${r.b-ux*top*1.28} ${r.a} ${r.b}
    L${r.i} ${r.j} Q${r.m+mx*2} ${r.n+my*2} ${r.k} ${r.l}
    Q${r.e+lx*2} ${r.f+ly*2} ${r.e} ${r.f}
    Q${endX-ly*3} ${endY+lx*3} ${s.e} ${s.f}
    Q${s.e-lx*2} ${s.f-ly*2} ${s.k} ${s.l}
    Q${s.m-mx*2} ${s.n-my*2} ${s.i} ${s.j}Z`);
  c.fillStyle=color;c.fill(outline);
  c.fillStyle=roundedFabric(c,x,y,jx,jy,bend);c.fill(outline);
  c.strokeStyle=ink;c.lineWidth=.97;c.stroke(outline);
  c.save();c.clip(outline);
  path(c,`M${r.a} ${r.b} Q${jx+mx*1.5} ${jy+my*1.5} ${r.k} ${r.l}
    L${jx-lx*2} ${jy-ly*2} L${r.k} ${r.l} Q${endX} ${endY} ${s.e} ${s.f}
    L${endX-ly*9} ${endY+lx*9} L${r.e+lx*14} ${r.f+ly*14} L${r.m+mx*14} ${r.n+my*14}Z`,
    mix(color,[31,12,55],.37));
  curve(c,`M${s.i} ${s.j} Q${s.a} ${s.b} ${x+uy*top*.91} ${y-ux*top*.91}`,'#ffcf9175',1.8);
  c.restore();
  return lower;
}

export function drawAvatarLegs(c:AvatarContext,p:AvatarPose,a:Avatar,b:BodyPose) {
  const facing=Math.sin(p.hipAngle),profile=Math.abs(facing);
  const pants=a.pants||'#3b435e';
  const legs=[legPose(p,b,-1),legPose(p,b,1)].sort((a,b)=>a.depth-b.depth);
  for(const {footX,floor,lift} of legs) {
    oval(c,footX,floor+5,10-lift*.2,2.75,'rgba(32,21,38,'+(.32*Math.exp(-lift/4))+')');
  }
  // Bridge the trouser legs under the moving hem, even during a wide stride.
  oval(c,b.hipX,b.hipY+3,14-profile*4,7,mix(pants,[22,12,40],.32));
  for(const {side,hipX,hipY,kneeX,kneeY,footX,footY,depth,pitch} of legs) {
    const color=mix(pants,[24,10,43],Math.min(.42,Math.max(0,-depth*.035)));
    const width=1+depth*.007;
    const angle=fabric(c,hipX,hipY,kneeX,kneeY,footX,footY-2,8*width,7.3*width,5.5*width,color);
    c.save();c.translate(footX,footY);
    c.save();c.rotate(angle);
    capsule(c,-5.8,-6.1,11.6,4,1.5,mix(color,[30,11,48],.43),ink);
    curve(c,'M-4 -5 Q0 -4 4 -5','#fff6e13d',.95);
    c.restore();
    c.rotate(pitch);
    c.translate(facing*3.3+side*.85*Math.cos(p.hipAngle),0);
    c.scale(facing<0?-1:1,1);
    c.scale((.97+profile*.19)*width,width);
    const shoe=mix(a.shoes||'#f7f1e6',[55,35,71],Math.max(0,-depth*.017));
    path(c,'M-8 -1 Q-8 -6 -4 -6 L1 -6 Q3 -6 5 -3 Q9 -2 9 2 L8 5 Q2 7 -8 5Z',shoe,ink,1.13);
    path(c,'M-8 -3 L-5 -1 L0 -2 L4 1 L-8 2Z',mix(shoe,[73,44,86],.3));
    path(c,'M-8 1 Q2 3 9 1 L8 5 Q1 7 -8 5Z','#ffecd8',ink,.84);
    if(Math.cos(p.hipAngle)<-.2){
      path(c,'M-5 -4 Q0 -6 5 -4 L4 0 Q0 1 -4 0Z',pants);
      curve(c,'M-2 -3 H2','#ffe4bb',1.34);
    }else curve(c,'M-2 -4 L2 -4 M-1 -2 L3 -2','#66526c',.86);
    c.restore();
  }
}

function drawHand(c:AvatarContext,a:Avatar,open:number) {
  const shade=mix(a.skin,[93,22,45],.35);
  c.save();
  c.scale(1+open*.13,1);
  path(c,'M-3 -3 Q-5 .3 -4 3 L-3 5 Q0 7 3.6 4 Q5 1 3 -3Z',a.skin,ink,.88);
  path(c,'M2 -2 L4 0 L3.5 4 Q-.6 7 -3 4 Q1 5 2 -2Z',shade);
  if(open>.02) {
    c.save();c.translate(0,2);c.scale(1,open);
    for(const [x,h] of [[-3,5.7],[-1,6.6],[1,6.1],[3,4.6]]){
      c.save();c.translate(x,0);c.rotate(-x*.069);
      path(c,`M-1.06 0 L-1.06 ${h} q1 2.3 2.15 0 L1.06 0`,a.skin,'#622239',.58);
      c.restore();
    }
    c.restore();
  }
  c.save();c.rotate(open*.72);
  path(c,'M-3 -1 Q-6 -.5 -5 2.5 Q-4 4 -2 1',a.skin,'#66253a',.82);
  c.restore();
  c.restore();
}

export function drawAvatarArm(c:AvatarContext,a:Avatar,p:AvatarPose,arm:ArmPose,side:number) {
  const {sx,sy,ex,ey,x,y,lift,depth,wrist,handScale}=arm;
  const short=a.outfit==='overalls'||a.outfit==='dress';
  const loose=a.outfit==='hoodie'||a.outfit==='crew'||!a.outfit;
  const cloth=mix(a.shirt,[34,13,51],Math.min(.45,Math.max(0,-depth*.029)));
  c.save();
  const width=1+depth*.008;
  if(short){
    fabric(c,sx,sy,ex,ey,x,y,4.5,4.2,3.25,a.skin);
    fabric(c,sx,sy,(sx+ex)/2,(sy+ey)/2,ex,ey,6.5,6.9,5.7,cloth);
  }else{
    const angle=fabric(c,sx,sy,ex,ey,x,y,(loose?7.5:6.9)*width,(loose?9.1:7.7)*width,5.25*handScale,cloth);
    c.save();c.translate(ex,ey);c.rotate(Math.atan2(sx-ex,ey-sy));
    path(c,'M-6 1 Q-2 -1 4 -2 L-1 1 L3 1 Q-3 4 -6 1Z','#32113954');
    if(a.outfit==='jacket')curve(c,'M-6 -6 Q0 -5 6 -6','#ffcecb',2.9);
    c.restore();
    c.save();c.translate(x,y);c.rotate(angle);c.scale(handScale,handScale);
    capsule(c,-5.45,-4.55,10.9,4.8,1.75,mix(cloth,[30,11,48],.18),ink);
    curve(c,'M-4 -3 L-4 -1 M-2 -3 L-2 -1 M0 -3 L0 -1 M2 -3 L2 -1','#ffffff47',.8);
    c.restore();
  }
  c.translate(x,y);c.rotate(wrist);c.scale(side*(p.back>.5?-1:1)*handScale,handScale);
  drawHand(c,a,Math.max(lift,p.clap*.65));
  c.restore();
}

export function drawAvatarTorso(c:AvatarContext,a:Avatar,p:AvatarPose,b:BodyPose) {
  c.save();
  const loose=!a.outfit||a.outfit==='crew'||a.outfit==='hoodie';
  const angle=p.yaw-b.chestYaw;
  const side=Math.sin(angle),front=Math.cos(angle);
  c.scale((loose?1.08:1)*Math.sqrt(1-.44*side*side),1);
  const shadow=mix(a.shirt,[44,14,49],.4);
  const hem=Math.sin(p.phase-1.24)*b.walk*1.2+p.breath*.43;
  c.transform(1,0,-hem/33,1,-hem*1.44,0);
  path(c,'M-18 -39 Q-20 -48 -7 -49 Q0 -51 7 -49 Q20 -48 18 -39 Q15 -33 18 -27 Q21 -22 15 -20 L14 -17 Q0 -14 -14 -17 L-15 -20 Q-20 -22 -18 -28 Q-15 -35 -18 -39Z',
    a.shirt,ink,1.2);
  path(c,'M-17 -40 Q-17 -27 -6 -25 L-14 -26 Q-10 -22 -3 -22 Q9 -21 14 -25 L7 -24 Q15 -28 17 -39 Q15 -33 18 -27 Q21 -22 15 -20 L14 -17 Q0 -14 -14 -17 L-15 -20 Q-20 -22 -18 -28Z',shadow);
  curve(c,'M-17 -43 Q-15 -48 -7 -48','#ffc179',1.4);
  const shade=c.createLinearGradient(-17,0,17,0);
  shade.addColorStop(0,'#37143d5c');shade.addColorStop(.32,'#ffa95f29');shade.addColorStop(.68,'#130e2012');shade.addColorStop(1,'#1f103d69');
  oval(c,0,-34,16.7,14.7,shade);
  c.save();c.translate(p.facing*1.4,0);
  path(c,'M-5 -55 L-5 -48 L-8 -47 Q0 -37 8 -47 L5 -48 L5 -55Z',a.skin,'#40192f',.85);
  path(c,'M-5 -54 L5 -54 L5 -49 L-2 -44 L-5 -47Z',mix(a.skin,[89,15,39],.43));
  c.restore();
  const skirt=a.outfit==='dress';
  if(front>-.04||skirt){
    c.save();
    if(!skirt){
      c.translate(side*9,0);
      c.scale(.43+.57*Math.max(0,front),1);
    }
    c.globalAlpha=Math.min(1,Math.max(0,(front+.04)*4));
    curve(c,'M-8 -47 Q0 -36 8 -47','#fff6dcad',2.5);
    if(!a.outfit||a.outfit==='crew'){
      path(c,'M-15 -44 L0 -34 L15 -44 L14 -37 L0 -27 L-14 -37Z',mix(a.shirt,[83,18,51],.44));
      curve(c,'M-8 -46 Q0 -31 8 -46','#ffd044',1.12);
      path(c,'M-2 -39 H2 L0 -35Z','#ffc948','#873526',.47);
    }
    if(skirt)c.globalAlpha=1;
    drawOutfitDetails(c,a,p);
    c.restore();
  }
  if(front<.35){
    c.save();
    c.globalAlpha=Math.min(1,(.35-front)*2);
    c.translate(-side*8,0);
    c.scale(.44+.56*Math.max(0,-front),1);
    drawOutfitBack(c,a,b.chestYaw);
    c.restore();
  }
  oval(c,-p.facing*1.8,-46,11.3,3.8,'#2e0b3842');
  if(a.outfit!=='dress')curve(c,'M-14 -20 Q0 -17 14 -20','#fffce448',1.18);
  c.restore();
}
