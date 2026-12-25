import type { Fixture } from '../map';
import type { Context } from './primitives';
import { surface, rect, text } from './primitives';
export function drawInteraction(c: Context, f: Fixture, tick: number, reducedMotion: boolean, player: {x:number;y:number}) {
  const { x, y, w, h } = f;
  const pulse = reducedMotion ? .5 : (Math.sin(tick / 420) + 1) / 2;
  c.save();
  c.lineCap = 'round';
  // Four small corners expose the target without obscuring its artwork.
  c.shadowColor = '#fffbea'; c.shadowBlur = 9 + pulse * 5;
  const inset = 7+pulse*3, length = 14;
  c.strokeStyle = '#ffefd0'; c.lineWidth = 2.5;
  for (const [cx, cy, dx, dy] of [
    [x - inset, y - inset, 1, 1], [x + w + inset, y - inset, -1, 1],
    [x - inset, y + h + inset, 1, -1], [x + w + inset, y + h + inset, -1, -1],
  ]) {
    c.beginPath(); c.moveTo(cx + dx * length, cy); c.lineTo(cx, cy); c.lineTo(cx, cy + dy * length); c.stroke();
  }
  c.shadowBlur = 0;
  const badgeY = y - 25 - (reducedMotion ? 0 : pulse * 3);
  const obscuresPlayer = Math.abs(x+w/2-player.x)<54 && badgeY>player.y-135 && badgeY<player.y+36;
  const badgeX = obscuresPlayer ? player.x+(player.x<x+w/2?58:-58) : x+w/2;
  surface(c, badgeX - 14, badgeY - 14, 28, 27, 9, '#796596', '#451078');
  text(c, 'E', badgeX, badgeY + 5, 14, '#fffbea', 800);
  c.restore();
}

export function drawHover(c: Context, label: string, point: {x:number;y:number}, width:number, height:number) {
  c.save();
  c.font='700 13px "Segoe UI", sans-serif';
  const w=Math.min(width-10,c.measureText(label).width+32);
  if(w>32&&height>44){
    const x=Math.max(5,Math.min(width-w-5,point.x-w/2));
    const y=point.y>56?point.y-50:Math.min(height-37,point.y+22);
    rect(c,x,y+3,w,32,16,'#21054544');
    rect(c,x,y,w,32,16,'#393747','#fffbea');
    c.fillStyle='#fffbea';c.textAlign='center';
    c.fillText(label,x+w/2,y+21,w-16);
  }
  c.restore();
}
