import { studioMotion } from './studioMotion';
import { drawFaces } from './studioFaces';
import { drawTyping, drawWave, drawToast } from './studioHands';

function steam(c: CanvasRenderingContext2D, time: number, lift: number) {
  // A continuous wisp follows the cup at its base and drifts freely above it.
  const x = 973 + 4.4 * lift, y = 414 - 9.5 * lift;
  const plume = c.createLinearGradient(0, y, 0, y-58);
  plume.addColorStop(0, '#ffede020');
  plume.addColorStop(.32, '#ffeed948');
  plume.addColorStop(1, '#ffebdf00');
  c.strokeStyle = plume;
  for (let i = 0; i < 2; i++) {
    c.lineWidth = 3 + i * 2;
    c.beginPath();
    c.moveTo(x + i*4, y);
    for (let k = 1; k <= 58; k++) {
      const drift = k * .21 * Math.sin(.115 * k - time * 2.1 + i * .9);
      c.lineTo(x + i*4 + drift, y-k);
    }
    c.stroke();
  }
}

export function paintStudio(c: CanvasRenderingContext2D, img: HTMLImageElement, elapsed: number) {
  const beat = studioMotion(elapsed);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  drawWave(c, img, elapsed, beat.wave);
  drawFaces(c, img, beat.editor, beat.designer, beat.friend);
  drawTyping(c, img, beat);
  drawToast(c, img, beat.toast);
  steam(c, elapsed, beat.toast);
}
