import type { Context } from './primitives';
import { rect, line } from './primitives';

export function drawNotebook(c: Context, x: number, y: number, color: string, angle = -.1) {
  c.save(); c.translate(x, y); c.rotate(angle);
  rect(c, 1, 3, 28, 35, 3, '#3d394528');
  rect(c,0,2,28,35,3,'#754d43');
  rect(c,1,1,26,35,2,'#fff1d7');
  rect(c, 0, 0, 28, 35, 3, color);
  line(c, 5, 1, 5, 34, '#ffffff55', 2);
  rect(c, 9, 8, 12, 3, 1, '#ffffff7d');
  for(let i=0;i<5;i++)line(c,-2,5+i*6,3,5+i*6,'#614f54',1.7);
  line(c,24,0,24,34,'#332d4759',2);
  line(c,19,34,19,39,'#ab6054',2);
  c.restore();
}
