import type { Context } from './primitives';
import { line, oval, rect } from './primitives';
import { gradient } from './Materials';

export function drawWindowBay(c:Context,x:number,evening:boolean,seed:number) {
  c.save();c.translate(x,0);
  rect(c,-9,-3,226,53,4,'#614f4c');
  rect(c,-6,-2,220,49,3,'#eed3af');
  rect(c,-3,1,214,44,1,'#615765');
  c.save();
  rect(c,0,4,208,38,1,evening?gradient(c,4,38,'#797eac','#efb8ac','#ffdfa9'):gradient(c,4,38,'#8cbdd2','#d4e8e6','#fff1cd'));
  c.clip();
  oval(c,seed%2?167:40,17,8,8,'#fff8d6');
  for(let i=0;i<8;i++){
    const px=(seed*35+i*61)%217;
    oval(c,px,9+i%4*4,13,2,'#ffffff74');
  }
  for(let i=0;i<17;i++){
    const px=i*14-6,py=17+Math.sin(i*74+seed)*7+i%4*3;
    rect(c,px,py,13,32,1,evening?'#656682':'#91b2be');
    for(let j=0;j<3;j++)line(c,px+4,py+4+j*5,px+8,py+4+j*5,evening?'#ffdf9e':'#d2e1d7',2);
  }
  for(let i=0;i<24;i++){
    const px=i*10,py=38+Math.sin(i*.62+seed)*6;
    oval(c,px,py,12,8,evening?'#4b596b':'#668e81');
    oval(c,px-2,py-4,9,5,evening?'#7e7881':'#9db692');
  }
  for(let i=0;i<3;i++){
    const px=71*i;
    line(c,px+4,41,px+28,4,'#ffffff3a',9);
    line(c,px+14,41,px+38,4,'#ffffff44',2);
    if(i)rect(c,px-5,3,5,40,0,'#fff0ce','#715d5488');
  }
  line(c,0,12,208,12,'#fff0ce',2);
  c.restore();
  rect(c,-12,44,232,8,2,'#916f57');
  rect(c,-12,42,232,6,2,'#ffe5bd');
  for(const px of [-6,199]){
    for(let i=0;i<3;i++)rect(c,px+i*5,-2,7,44-i%2*4,3,i===1?'#cdb89f':'#f9ead4');
    line(c,px,28,px+15,28,'#a57b50',3);
  }
  c.restore();
}
