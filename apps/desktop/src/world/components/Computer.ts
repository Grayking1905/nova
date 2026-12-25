import { gradient, ink, gold, cream, mint, pink } from './Materials';
import { rect, line, oval } from './primitives';
import type { Context } from './primitives';

export function drawComputer(c:Context,x:number,y:number,variant:number) {
  c.save();c.translate(x,y);
  oval(c,4,41,49,9,'#352f4933');
  rect(c,-22,40,44,6,3,'#c6c8c4',ink);
  rect(c,-7,21,14,22,3,gradient(c,20,20,ink,'#ced0d1'));
  rect(c,-49,-10,98,48,6,ink,'#d9cfbd');
  rect(c,-45,-6,90,37,3,gradient(c,-6,37,...(variant%2?['#40577a','#c79aab','#f4bb85']:['#66858d','#abc6b6','#f5d49d'])));
  c.save();c.clip();
  oval(c,23,7,7,7,cream);
  for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(-45,34);
    for(let k=0;k<=18;k++)c.lineTo(-45+k*5,14+i*6+Math.sin(k*.73+i*5+variant)*5+Math.cos(k*2)*1.7);
    c.lineTo(45,34);c.fillStyle=['#646482aa','#465574','#32394e'][i];c.fill();
  }
  if(variant%3){
    rect(c,-41,-2,46,28,2,'#24293ae6');
    for(let j=0;j<3;j++)oval(c,-37+j*4,1,1.2,1.2,[pink,gold,mint][j]);
    for(let j=0;j<5;j++)line(c,-37+j%3*4,6+4*j,-29+(j*variant*7)%26,6+4*j,[mint,cream,pink][j%3],1.5);
  }
  line(c,8,31,33,-6,'#fff6ef15',10);
  c.restore();
  oval(c,0,-8,1.1,1.1,'#8da8ba');
  rect(c,-7,33,14,1.5,1,'#bab7c6');
  c.restore();
}
