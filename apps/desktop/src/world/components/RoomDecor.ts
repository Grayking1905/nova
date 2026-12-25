import type { Zone } from '../map';
import { fixtures } from '../map';
import type { Context } from './primitives';
import { rect, text, line, oval, surface } from './primitives';
import { cream, display, gold, ink, palette, pink, ring, sprig, star, violet } from './Materials';
import { drawRug } from './Rug';

function gallery(c:Context,x:number,y:number,colors:string[]) {
  for(let i=0;i<3;i++){
    const px=x+i*52;
    surface(c,px,y,45,59,4,cream,'#764975');
    rect(c,px+4,y+4,37,46,2,colors[i]);
    if(i===1)star(c,px+22,y+26,14,cream);
    else {
      oval(c,px+16,y+17,8,8,gold);
      for(let j=0;j<3;j++)line(c,px+9,y+30+j*6,px+35,y+30+j*6,cream,3);
    }
  }
}

function garden(c:Context) {
  for(const [x,y,w,h] of [[20,48,1020,31],[20,80,35,561],[1005,80,35,561],[55,612,255,38],[750,612,255,38]]) {
    rect(c,x,y,w,h,15,'#32775b');
    const length=Math.max(w,h);
    for(let i=0;i<length-13;i+=16){
      const px=x+(w>h?i+12:17+Math.sin(i)*5),py=y+(w>h?16+Math.sin(i)*5:i+12);
      oval(c,px,py,16,10,i%3?'#699375':'#467463',i*.73);
      oval(c,px-3,py-4,11,6,'#a4bf80',i*.52);
      if(i%5===0)star(c,px+2,py,6,i%3?pink:cream,6);
    }
  }
  for(let i=0;i<9;i++) {
    const a=i*2*Math.PI/9;
    oval(c,530+Math.cos(a)*157,360+Math.sin(a)*118,24,15,'#59856567',a);
    oval(c,530+Math.cos(a)*157,357+Math.sin(a)*118,22,14,'#fff2ca',a);
  }
  for(let i=0;i<3;i++)oval(c,530+Math.sin(i*4)*15,522+i*33,30,12,cream,i*.12);
}

export function drawRoomDecor(c:Context,z:Zone) {
  const {id}=z;
  const {rug,edge,trim,fabric}=palette(id);
  c.save(); c.translate(z.x,z.y);
  switch(id) {
    case 'stage':
      drawRug(c,205,305,650,276,rug,edge,36);
      surface(c,226,182,607,78,16,'#685b65','#473f4a');
      for(let i=0;i<14;i++)rect(c,245+i*42,240,24,5,3,gold);
      for(const px of [182,774]){
        for(let i=0;i<6;i++){
          const curtain=c.createLinearGradient(px+i*16,0,px+i*16+18,0);
          curtain.addColorStop(0,'#583c4b'); curtain.addColorStop(.45,'#b37078'); curtain.addColorStop(1,'#754554');
          rect(c,px+i*16,59,18,110+Math.sin(i*.7)*12,8,curtain);
        }
        rect(c,px-4,54,106,8,4,gold);
      }
      for(const x of [319,741])star(c,x,211,15,trim);
      for(let i=0;i<9;i++) {
        const px=410+i*30;
        rect(c,px,204,8,8,4,trim);
      }
      break;
    case 'studio':
      drawRug(c,175,204,710,393,rug,edge,62);
      for(const [i,x] of [260,440,620,800].entries()){
        const color=[pink,cream,gold,violet][i];
        for(const y of [266,538]) {
          oval(c,x,y,37,24,color+'88',i*.9);
          oval(c,x+37,y-25,9,6,color+'88');
          oval(c,x-38,y+27,5,5,color+'88');
        }
      }
      gallery(c,131,94,[violet,'#c17f78','#6491ac']);
      break;
    case 'meeting':
      drawRug(c,164,201,732,398,rug,edge,181);
      for(const a of [-.28,.28])ring(c,530,400,313,132,'#d2d1e37c',3,a);
      for(let i=0;i<20;i++){
        const a=i*2.4;
        star(c,530+Math.cos(a)*266,399+Math.sin(a)*147,i%3?4:8,i%2?cream:pink,5);
      }
      for(const [px,py,r] of [[179,132,43],[114,516,23],[935,390,32]]) {
        oval(c,px,py,r,r,fabric); ring(c,px,py,r*1.55,r*.39,cream,6,-.4);
        oval(c,px-8,py-10,r*.22,r*.2,'#ffffff85');
      }
      break;
    case 'sprint':
      drawRug(c,174,205,712,390,rug,edge,32);
      for(let i=0;i<5;i++){
        const x=275+i*104;
        rect(c,x,307,94,4,2,i===4?cream:violet);
        rect(c,x,491,94,4,2,i>2?cream:violet);
      }
      for(const x of [220,759])for(let i=0;i<3;i++){
        const px=x+i*26;
        line(c,px,447,px+12,457,cream,6);line(c,px+12,457,px,467,cream,6);
      }
      for(let i=0;i<4;i++)rect(c,154+i*29,139-i*17,20,22+i*17,5,[violet,pink,gold,edge][i]);
      break;
    case 'work':
      for(const desk of fixtures.filter(f=>f.zoneId===id&&f.type==='desk')) {
        const x=desk.x-z.x, y=desk.y-z.y;
        drawRug(c,x-13,y-19,206,231,rug,edge,32);
      }
      for(const x of [180,639])for(let i=0;i<10;i++){
        const height=14+Math.abs(Math.sin(i*1.2+x))*40;
        rect(c,x+i*22,101-height/2,14,height,7,i%2?edge:'#8ca2af');
      }
      break;
    case 'hub':
      drawRug(c,219,144,622,455,rug,edge,84);
      for(const x of [303,757]) {
        for(let i=0;i<4;i++)ring(c,x,232,49-i*10,49-i*10,'#fffbea92',5);
        oval(c,x,232,12,12,rug);
      }
      display(c,'nova',519,119,63,ink);star(c,612,84,18,violet);
      gallery(c,112,175,[violet,'#bc795d','#508279']);
      for(const x of [326,734])star(c,x,401,11,'#ffe9a0');
      sprig(c,911,352,1.1);
      break;
    case 'garden':
      garden(c);
      break;
    case 'lounge':
      for(const x of [104,584]) {
        drawRug(c,x,233,372,359,rug,edge,76);
        for(let i=0;i<3;i++)ring(c,x+184,427,104+i*12,104+i*12,'#ffdeb0b3',4);
      }
      for(const x of [200,736]) {
        rect(c,x,91,121,83,9,'#654054',cream);
        text(c,x===200?'COFFEE':'BAKERY',x+60,111,12,gold,800);
        const menu=x===200?['Espresso','Flat white','Mocha']:['Croissant','Brioche','Cookie'];
        menu.forEach((item,i)=>{
          text(c,item,x+12,130+i*15,11,cream,600,'left');
          line(c,x+86,126+i*15,x+106,126+i*15,'#ffedbe99',2);
        });
      }
      break;
    case 'library':
      drawRug(c,193,221,675,371,rug,edge,38);
      for(const x of [227,830])for(let i=0;i<6;i++)star(c,x,285+i*45,9,trim,4);
      for(let i=0;i<3;i++){
        const px=110+i*265;
        rect(c,px+8,90,164,29,12,ink);
        display(c,`SHELF 0${i+1}`,px+90,110,13,cream);
      }
      break;
  }
  c.restore();
}
