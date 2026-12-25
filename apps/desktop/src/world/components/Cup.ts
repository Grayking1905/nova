import type { Context } from './primitives';
import { gradient } from './Materials';
import { oval, rect } from './primitives';

export function drawCup(c: Context, x: number, y: number, color = '#faf3e6') {
  oval(c,x+2,y+5,12,8,'#55363239');
  oval(c,x+9,y,5,4,color);
  oval(c,x+10,y,2.3,2,'#724a4059');
  rect(c,x-8,y-3,16,12,5,color);
  rect(c,x-8,y-3,16,12,5,gradient(c,y-3,12,'#ffecd416','#472f4238'));
  oval(c,x,y-3,9,7,color);
  oval(c,x,y-3,6.8,5.2,'#945d3b');
  oval(c,x,y-3,5.6,4.5,'#65402c');
  c.beginPath(); c.arc(x - 1, y - 3, 3, Math.PI, Math.PI * 1.8);
  c.strokeStyle = '#e8be8d'; c.lineWidth = 1.3; c.stroke();
}
