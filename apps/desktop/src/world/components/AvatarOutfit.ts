import type { Avatar } from '../../types';
import type { AvatarPose } from './AvatarMotion';
import { capsule, curve, material, mix, oval, path, stroke, volume } from './AvatarPaint';

// Curved shoulder seams and folds follow the shoulder blades as the rib cage
// rotates. Leave the waist fixed so the fabric twists above the belt.
export function drawOutfitBack(c:CanvasRenderingContext2D,a:Avatar,twist:number){
  const dark=mix(a.shirt,[24,9,49],.44);
  const light=mix(a.shirt,[255,216,157],.21);
  c.save();
  c.transform(1,0,twist*.18,1,twist*3.6,0);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(0,side*twist*3);
    path(c,'M1 -40 Q7 -47 16 -42 Q18 -33 9 -29 Q6 -26 3 -29 Q7 -31 8 -35 Q5 -39 1 -40Z',dark);
    path(c,'M2 -40 Q7 -44 14 -42 Q9 -40 5 -36Z',light);
    curve(c,'M15 -33 Q13 -29 7 -27 M14 -26 L9 -25','#26123069',1.14);
    c.restore();
  }
  curve(c,'M0 -39 Q-1 -31 0 -26',dark,1.1);
  if(a.outfit==='hoodie'){
    path(c,'M-15 -46 Q-16 -34 1 -28 Q16 -33 15 -46Z','#1a0b3259');
    path(c,'M-15 -47 Q0 -54 15 -47 Q17 -39 3 -32 Q0 -30 -3 -32 Q-17 -38 -15 -47Z',dark,'#261231',1.2);
    path(c,'M-14 -46 Q-2 -43 14 -46 Q11 -38 2 -35 Q-7 -35 -14 -46Z',a.shirt);
    curve(c,'M-12 -46 Q-1 -42 11 -46 M-10 -41 Q-7 -38 -3 -37',light,1.3);
    curve(c,'M0 -43 Q-2 -39 1 -33',dark,.9);
  }else{
    curve(c,'M-8 -48 Q0 -42 8 -48',dark,3);
    curve(c,'M-7 -47 Q0 -43 7 -47',light,1.3);
    if(a.outfit==='jacket'||a.outfit==='crew'||!a.outfit){
      path(c,'M-16 -42 Q0 -36 16 -42 L15 -38 Q0 -31 -15 -38Z',a.outfit==='jacket'?'#f9c6c2':light);
      curve(c,'M-15 -37 Q0 -31 15 -37',dark,1);
    }
    if(a.outfit==='overalls'){
      const pants=a.pants||'#3b435e';
      curve(c,'M-10 -47 L7 -29 M10 -47 L-7 -29',pants,4.2);
      path(c,'M-12 -31 H12 V-18 Q0 -15 -12 -18Z',pants);
    }
  }
  c.restore();
}

export function drawOutfitDetails(c:CanvasRenderingContext2D,avatar:Avatar,p:AvatarPose){
  const outfit=avatar.outfit||'crew';c.save();
  if(outfit==='hoodie'){
    const shade=mix(avatar.shirt,[26,9,48],.54);
    path(c,'M-7 -48 Q-18 -55 -18 -45 Q-13 -37 0 -37 Q14 -38 18 -45 Q17 -55 7 -48 L0 -42Z',shade,'#25112e',1);
    path(c,'M-17 -48 L0 -39 L16 -48 Q10 -38 0 -37 Q-13 -39 -17 -48Z',avatar.shirt);
    curve(c,'M-16 -48 L-12 -49 L-7 -47','#ffb678',1.15);
    c.globalAlpha*=1-p.back;
    for(const side of [-1,1]){
      const tip=side*6-p.hairSway*15;
      curve(c,`M${side*5} -40 Q${side*5} -35 ${tip} -31`,'#f6eddb',1.45);
      oval(c,tip,-31,1,1.5,'#fac681');
    }
    path(c,'M-7 -31 H7 L12 -24 Q0 -20 -12 -24Z','#21143529','#fff4cd57',.9);
    curve(c,'M-11 -24 L-7 -30 M11 -24 L7 -30','#38273c6b',1.35);
  }else if(outfit==='blazer'||outfit==='jacket'){
    c.globalAlpha*=1-p.back;material(c,-7,-45,14,24,2,'#f2ead7',.04);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      path(c,'M6 -47 L11 -50 L16 -41 L11 -40 L13 -38 L6 -24 L4 -39Z',mix(avatar.shirt,[21,15,43],.43),'#26152c',.7);
      curve(c,'M10 -48 L6 -42 L6 -33','#ffffff55',1.15);
      c.restore();
    }
    if(outfit==='blazer'){for(const y of [-32,-25])oval(c,2,y,1.3,1.3,'#e1cf9d');}
    else{curve(c,'M-6 -43 Q0 -36 6 -43','#ad7481',1);capsule(c,-14,-32,8,5,1,'#00000020');capsule(c,6,-32,8,5,1,'#00000020');}
  }else if(outfit==='overalls'){
    material(c,-12,-35,24,18,4,avatar.pants||'#3b435e',.12);
    for(const side of [-1,1]){capsule(c,side*9-2,-48,4,20,2,avatar.pants||'#3b435e');oval(c,side*9,-34,1.8,1.8,'#e0c897');}
    c.globalAlpha=1-p.back;
    path(c,'M-7 -31 H7 V-24 L0 -21 -7 -24Z','#ffffff22','#efcf9077',.9);
    curve(c,'M-5 -28 L5 -28','#fff9d283',1.1);
    for(const x of [-9,9])oval(c,x,-34,1.8,1.8,volume(c,x,-34,2,'#ffc96c',.5,.6));
  }else if(outfit==='dress'){
    c.save();c.translate(0,-29);c.rotate(p.hairSway*.58);c.scale(.87,1-.38*p.seat);c.translate(0,29);
    path(c,'M-15 -29 L-24 -10 Q-1 -1 24 -10 L15 -29Z',volume(c,0,-27,26,avatar.shirt),'#311e4155');
    curve(c,'M-22 -12 Q0 -4 22 -12','#fff0ce9e',1.5);
    stroke(c,[[-14,-27],[14,-27]],'#fff0cb',2);for(const x of [-13,0,13])stroke(c,[[x*.55,-23],[x,-10+p.seat*3]],'#ffffff28',1);
    c.globalAlpha=1-p.back;oval(c,0,-28,3,2,'#e6c88f');
    c.restore();
  }
  c.restore();
}
