import type { Avatar } from '../../types';
import type { AvatarPose } from './AvatarMotion';
import type { AvatarContext } from './AvatarPaint';
import { curve, mix, oval, path } from './AvatarPaint';

const ink='#201127';
const rim='#ffb25e';
const tied=(a:Avatar)=>a.accessory==='cap'||a.accessory==='beanie';
const dark=(a:Avatar)=>mix(a.hair,[18,7,34],.55);
const light=(a:Avatar)=>mix(a.hair,[255,173,173],.2);

function drawWaves(c:AvatarContext,a:Avatar) {
  const shade=dark(a);
  path(c,`M-2 -24 Q-22 -30 -27 -12 Q-38 -7 -32 3 Q-43 11 -34 17
    Q-45 25 -34 33 Q-31 45 -21 39 Q-12 49 -3 37 Q10 50 17 40
    C29 48 44 33 33 27 Q45 19 33 11 Q43 0 29 -7 Q28 -27 -2 -24Z`,shade,ink,1.2);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    path(c,`M11 -16 C36 -17 18 -4 32 0 Q37 4 33 9 Q32 4 28 6
      C18 12 41 14 33 24 Q29 29 33 33 C21 30 34 22 23 19 Q16 13 23 7 Q12 2 11 -16Z`,a.hair,ink,.8);
    path(c,'M8 8 C34 13 12 24 25 28 Q31 30 26 36 Q27 31 20 32 Q12 33 15 41 Q6 34 14 29 Q20 26 14 20Z',a.hair,ink,.9);
    path(c,'M19 -15 Q25 -10 24 -4 L22 -5 L23 -2 Q16 -7 19 -15 M30 13 Q38 16 33 22 L32 19 L31 20Z',light(a));
    curve(c,'M29 31 Q35 39 26 42 M32 0 Q40 6 34 10',a.hair,1.4);
    c.restore();
  }
  path(c,'M-12 -23 Q-23 -21 -25 -9 Q-35 -6 -32 3 Q-40 10 -34 17 Q-43 23 -36 31 Q-39 21 -30 17 Q-37 10 -29 4 Q-32 -6 -22 -6 Q-21 -18 -12 -23Z',rim);
}

function drawBuns(c:AvatarContext,a:Avatar,p:AvatarPose) {
  for(const side of [-1,1]){
    c.save();c.translate(side*17-p.facing*7,-20+side*3);c.scale(side,1);c.rotate(p.hairSway);
    path(c,'M-12 4 C-16 -8 -8 -14 0 -11 Q11 -12 12 -3 C21 5 6 17 -3 11Z',a.hair,ink,1.2);
    path(c,'M-9 9 C1 2 -7 -11 5 -10 Q0 -7 0 -2 Q9 -4 9 -9 Q14 -3 4 3 Q15 0 12 -4 Q18 9 3 12Z',dark(a));
    curve(c,'M-7 -8 C-3 -21 10 -17 6 -10 M10 -4 Q20 -9 15 -1 Q13 2 17 2',a.hair,1.25);
    path(c,'M-12 -2 Q-11 -13 1 -11 Q-5 -10 -7 -5 L-7 -8Z',side===-1?rim:light(a));
    c.restore();
  }
}

export function drawHairBack(c:AvatarContext,a:Avatar,p:AvatarPose) {
  c.save();c.translate(0,-72);
  const shade=dark(a);
  oval(c,0,-2,23.6,23.5,shade);
  if(a.style==='curly'){
    c.rotate(p.hairSway*.82);
    drawWaves(c,a);
  }else if(a.style==='long'){
    c.rotate(p.hairSway*.78);
    path(c,'M-24 -5 C-25 21 -26 28 -33 39 L-23 36 L-27 42 Q-13 40 -9 36 Q-11 40 -16 44 Q16 47 32 36 L26 35 C31 20 21 9 23 -8Z',shade,ink,1.1);
    path(c,'M-23 -3 Q-26 32 -31 37 L-27 34 Q-21 22 -23 -3Z',rim);
  }else if(a.style==='bun'&&!tied(a)){
    drawBuns(c,a,p);
  }else if(a.style==='ponytail'){
    c.translate(18-p.facing*26,-12);c.rotate(1.7*p.hairSway);
    path(c,'M-6 4 Q-2 -18 15 -8 C30 3 9 23 26 35 L18 32 Q18 37 22 39 Q-1 33 2 9 Q3 -2 -6 4Z',a.hair,ink,1.2);
    path(c,'M3 3 Q14 -1 11 12 Q9 31 21 38 Q0 33 3 3Z',shade);
    curve(c,'M6 -6 Q20 -7 17 10 M19 1 Q18 18 24 23',light(a),1.7);
    curve(c,'M-3 0 L1 -7','#ffb23c',3);
  }
  c.restore();
}

function tousled(c:AvatarContext,a:Avatar) {
  const shade=dark(a);
  path(c,`M-20 9 Q-28 6 -25 -2 Q-33 -1 -32 -12 Q-28 -8 -23 -14
    Q-32 -16 -27 -24 Q-24 -18 -14 -25 Q-20 -28 -13 -33 Q-11 -30 -4 -31
    Q7 -36 9 -25 Q15 -32 23 -25 Q28 -22 30 -27 Q33 -19 25 -16
    Q29 -11 33 -15 Q34 -6 26 -5 Q29 0 31 -2 Q29 5 22 3 L18 11
    Q20 1 13 -6 L6 -11 L-14 -6 L-17 4 L-19 1Z`,shade,ink,1.15);
  path(c,`M6 -14 C-8 -17 2 1 6 2 Q-4 0 -7 -10 Q-14 -5 -11 0 Q-16 -1 -17 -6
    Q-23 0 -26 -5 Q-19 -4 -17 -14 Q-23 -8 -31 -11 Q-25 -9 -17 -20
    Q-13 -26 0 -23 Q-1 -26 -12 -25 Q-4 -35 7 -26 L7 -20
    C16 -33 22 -17 29 -23 Q28 -17 21 -17 Q26 -9 31 -13 Q28 -6 19 -9
    L24 -4 Q13 -4 10 -12 Q8 -4 14 -2 Q6 -3 6 -14Z`,a.hair,ink,.9);
  path(c,'M-24 -11 Q-16 -13 -14 -20 L-15 -16 Q-9 -23 -1 -21 Q-10 -19 -13 -14 L-12 -11 L-15 -13Z M12 -21 Q17 -24 24 -18 L19 -19 L20 -17Z',light(a));
  path(c,'M-18 -5 Q-13 -14 -5 -16 Q-10 -16 -13 -14 Q-4 -22 5 -16 Q-4 -17 -5 -9 L-6 -14Z M6 -16 Q12 -24 20 -16 Q13 -20 6 -16Z',shade);
  path(c,'M-31 -12 Q-26 -8 -23 -14 Q-31 -16 -27 -24 Q-25 -18 -14 -25 Q-20 -28 -13 -33 Q-11 -30 -4 -31 Q7 -36 9 -25 Q4 -31 -3 -29 Q-12 -25 -14 -29 Q-14 -23 -24 -21 Q-28 -18 -19 -17 L-22 -16 L-19 -15 Q-27 -7 -31 -12Z',rim);
  curve(c,'M-7 -28 C-1 -36 10 -38 10 -26 M-21 1 Q-28 5 -30 0',a.hair,1.2);
}

function turnBoundary(c:AvatarContext,p:AvatarPose,back:boolean){
  const dir=p.facing<0?-1:1;
  const outer=dir*(back?-46:46);
  const edge=dir*(-41+84*p.back);
  c.beginPath();c.moveTo(outer,-52);c.lineTo(edge+dir*16,-52);
  c.bezierCurveTo(edge+dir*13,-9,edge-dir*7,-17,edge,0);
  c.bezierCurveTo(edge+dir*7,12,edge-dir*7,20,edge-dir*8,52);
  c.lineTo(outer,52);c.closePath();c.clip();
}

export function drawHairFront(c:AvatarContext,a:Avatar,p:AvatarPose) {
  c.save();c.translate(0,-72);
  const shade=dark(a);
  if(p.back>.001){
    c.save();
    // Turn hair across the cheek, keeping the leading profile visible
    // until the head is facing away.
    if(p.back<.999)turnBoundary(c,p,true);
    path(c,'M-24 0 Q-24 -28 1 -26 Q26 -26 24 1 Q22 19 5 24 L6 21 L-4 24 Q-22 20 -24 0Z',a.hair,ink);
    path(c,'M-22 0 Q-18 12 -7 13 L-9 10 Q2 19 12 12 L9 16 Q19 12 23 2 Q20 18 3 24 L6 21 L-5 24 Q-22 19 -22 0Z',shade);
    curve(c,'M-16 -14 Q-21 2 -13 7 M-8 -18 Q-12 0 -4 4 M14 -14 Q20 -3 12 8',light(a),1.6);
    if(a.style==='short'&&!tied(a)){
      tousled(c,a);
      path(c,'M-20 -6 Q-9 -12 -5 -8 L-7 -13 Q0 -5 16 -11 Q21 -4 17 7 L15 4 L14 12 Q6 18 -4 15 L0 19 Q-20 14 -20 -6Z',a.hair);
    }
    if(a.style==='curly'){c.rotate(p.hairSway*.82);drawWaves(c,a);}
    if(a.style==='long'){
      c.rotate(p.hairSway*.78);
      path(c,'M-23 -3 C-23 15 -22 30 -29 38 L-18 33 L-21 41 Q8 42 27 32 Q22 13 23 -7Z',a.hair);
      curve(c,'M-17 4 Q-15 22 -21 31 M-8 0 Q-9 29 -15 35 M9 5 Q12 29 8 36',light(a),1.5);
    }
    c.translate(-p.facing*2.6,0);
    const crown=c.createRadialGradient(-9,-13,1,0,-3,23);
    crown.addColorStop(0,'#ffb79136');crown.addColorStop(.6,'#ed8df605');crown.addColorStop(1,'#12092650');
    oval(c,0,-2,20,21,crown);
    path(c,'M-16 -11 Q-9 -20 -1 -17 L-6 -16 L-4 -15 Q-10 -15 -16 -9Z',light(a));
    path(c,'M-16 5 Q-9 15 2 16 L-3 12 Q8 18 17 5 Q14 17 1 20 L1 18 Q-9 19 -16 5Z',shade);
    curve(c,'M-18 -7 Q-16 5 -10 7 M12 -14 Q19 -6 15 2',light(a),1.3);
    c.restore();
  }
  if(p.back>=.999){c.restore();return;}
  if(p.back>.001)turnBoundary(c,p,false);
  c.rotate(p.hairSway*.32);c.translate(p.facing*2,0);
  if(a.style==='short'&&!tied(a)){
    tousled(c,a);
  }else if(a.style==='buzz'){
    path(c,'M-22 5 Q-28 -25 -1 -25 Q26 -25 22 5 L17 -10 L4 -13 L-2 -11 L-16 -12Z',a.hair,ink);
    path(c,'M-20 -7 Q-17 -25 0 -24 L-9 -20 L-6 -20Z',light(a));
    curve(c,'M-22 -4 L-17 -9 M-22 -1 L-18 -5',a.skin,1.3);
  }else{
    const curly=a.style==='curly';
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(side*p.hairSway*.68);
      if(curly){
        path(c,'M18 -9 C29 0 10 5 23 13 Q32 18 24 26 Q21 31 26 32 C17 34 16 29 19 24 Q23 19 18 14 Q13 8 18 -2Z',a.hair,ink,.9);
        curve(c,'M20 14 C35 17 18 29 29 29',light(a),1.5);
      }else if(a.style==='long'){
        path(c,'M16 -12 C14 4 27 20 11 35 Q20 33 22 26 L21 32 Q29 21 23 -6Z',a.hair,ink,.8);
        path(c,'M19 0 Q27 19 17 30 Q23 18 19 0Z',light(a));
      }else{
        curve(c,'M18 -9 C11 4 26 3 23 11 Q20 14 19 10',a.hair,2.3);
      }
      c.restore();
    }
    path(c,`M-22 6 Q-31 -16 -12 -24 Q8 -32 21 -17 Q29 -10 22 6
      Q19 0 16 -3 Q10 -4 6 -12 Q9 -6 12 -6 Q4 -7 1 -16
      Q-7 -11 0 0 Q-8 -3 -8 -12 Q-10 -4 -17 -3 Q-21 0 -22 6Z`,a.hair,ink,.95);
    path(c,'M-20 -4 Q-20 -20 -3 -21 L-10 -17 L-6 -17 Q-14 -13 -16 -7 L-16 -10Z M4 -22 Q16 -23 20 -12 L13 -17 L14 -14Z',light(a));
    path(c,'M-24 -4 Q-27 -22 -4 -26 Q-18 -21 -19 -14 L-20 -18Z',rim);
    path(c,'M-9 -7 Q-9 -17 -2 -19 Q-6 -14 -5 -9 M3 -17 Q12 -19 14 -11Z',shade);
    if(a.style==='bun'&&!tied(a))curve(c,'M11 -11 L16 -15 M14 -9 L19 -13','#ffc051',1.65);
    if(curly)curve(c,'M-17 -14 C-25 -1 -10 -7 -15 4 Q-19 9 -20 4',a.hair,2.45);
  }
  c.restore();
}
