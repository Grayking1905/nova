import type { Face } from './studioMotion';

type Pen = CanvasRenderingContext2D;

export function shape(c: Pen, d: string, fill: string | CanvasGradient, outline?: string, thickness = 1.6) {
  const path = new Path2D(d);
  c.fillStyle = fill;
  c.fill(path);
  if (outline) {
    c.lineWidth = thickness;
    c.strokeStyle = outline;
    c.stroke(path);
  }
}

// Coordinates are in the original illustration. Keep eyebrow, lashes, rims,
// freckles and the original iris intact outside the precise lid openings.
type Eye = {
  opening: Path2D;
  lid: Path2D;
  x: number; y: number; w: number; h: number;
  skin: string; shadow: string;
  arc: [number, number, number, number, number, number];
};

const eyes: Eye[] = [
  {
    opening: new Path2D('M1219 414 Q1225 411 1234 414 L1233 422 L1222 427Z'),
    lid: new Path2D('M1214 410 Q1226 402 1239 414 L1238 422 L1221 431 L1218 424Z'),
    x: 1215, y: 406, w: 25, h: 25, skin: '#c45431', shadow: '#92291f',
    arc: [1216,413,1226,407,1238,415],
  },
  {
    opening: new Path2D('M1264 395 Q1268 385 1283 384 L1280 399 L1269 403Z'),
    lid: new Path2D('M1259 401 Q1259 375 1289 374 L1307 370 L1295 393 Q1287 400 1267 406Z'),
    x: 1258, y: 369, w: 50, h: 38, skin: '#c75935', shadow: '#91311d',
    arc: [1262,398,1266,377,1298,380],
  },
  {
    opening: new Path2D('M946 309 Q958 302 970 302 Q958 311 946 309'),
    lid: new Path2D('M942 306 Q960 298 972 301 L971 305 Q951 315 943 309Z'),
    x: 940, y: 298, w: 34, h: 15, skin: '#dc6d50', shadow: '#bd5139',
    arc: [944,308,959,301,970,302],
  },
  {
    opening: new Path2D('M1003 291 Q1013 280 1027 275 Q1022 285 1003 291'),
    lid: new Path2D('M1000 292 Q1005 276 1028 272 L1028 279 Q1014 290 1000 292'),
    x: 999, y: 271, w: 31, h: 23, skin: '#e47450', shadow: '#ba4936',
    arc: [1002,290,1009,278,1027,274],
  },
];

function eye(c: Pen, img: HTMLImageElement, face: Face, index: number) {
  const { x,y,w,h,opening,lid,skin,shadow,arc } = eyes[index];
  const editor = index < 2;
  const shift = face.gaze * (editor ? -.85 : 1.1);
  const shut = face.eyes;
  if (shift) {
    c.save();
    c.clip(opening);
    c.drawImage(img, x, y, w, h, x + shift, y + shift * (editor ? 1.55 : .12), w, h);
    c.restore();
  }
  if (shut <= 0) return;
  const [ax, ay, bx, by, ex, ey] = arc;
  const travel = [11, 14, 4.2, 6.5][index];
  const middle = by + shut * ((ay + ey) / 2 + travel * 1.25 - by);
  const a = ay + travel * .45 * shut;
  const e = ey + travel * .24 * shut;
  const edge = `M${ax} ${a} Q${bx} ${middle} ${ex} ${e}`;
  c.save();
  c.clip(lid);
  const tone = c.createLinearGradient(x,y,x,y+h);
  tone.addColorStop(0, shadow);
  tone.addColorStop(.86, skin);
  c.globalAlpha = Math.min(1, shut * 4);
  shape(c, edge + ` L${x+w} ${e} V${y} H${x} V${a}Z`, tone);
  // The lower lid rises slightly to meet the lashes.
  c.globalAlpha = Math.max(0, (shut - .58) / .42);
  c.fillStyle = tone;
  c.fillRect(x, y, w, h);
  c.restore();
  c.save();
  c.globalAlpha = Math.min(1, shut * 5);
  const thickness = editor ? 6.5 : 4;
  const tip = index === 0 ? `L${ax-3} ${a-2}` : `L${ex+3} ${e-3}`;
  shape(c, edge + (index === 0 ? '' : tip) + ` Q${bx} ${middle-thickness} ${ax} ${a}` + (index === 0 ? tip : '') + 'Z', '#220e19', '#220e19', .75);
  c.restore();
}

// Each smile follows the original corner-to-corner line. Leave some of the
// teeth visible while listening and ease the cheeks into each syllable.
function smile(c: Pen, face: Face, x: number, y: number, angle: number, size: number, tone: string) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const { open, round } = face.mouth;
  const w = 22.5 - round * 3.6;
  const jaw = 9.5 + open * 10.5;
  const lip = 1 - open * 4;
  const gradient = c.createLinearGradient(0,-8,0,25);
  gradient.addColorStop(0, tone + '00');
  gradient.addColorStop(.14, tone);
  gradient.addColorStop(.88, tone);
  gradient.addColorStop(1, tone + '00');
  shape(c, 'M-28 -5 Q-11 -10 27 -7 L27 6 Q22 29 -4 26 Q-24 25 -28 -5Z', gradient);
  shape(c, `M${-w} 0 Q-6 -5 ${w} -1 Q-4 ${lip} ${-w} 2Z`, '#912937');
  shape(c, `M${-w} 0 Q-3 ${jaw*2.55} ${w} 0 Q-1 ${jaw*1.42} ${-w} 0Z`, '#a4363d');
  const mouth = new Path2D(`M${-w} 0 Q0 ${lip} ${w} 0 C${w*.63} ${jaw*1.2} ${-w*.45} ${jaw*1.5} ${-w} 0Z`);
  c.save();
  c.clip(mouth);
  c.fillStyle = '#360e23';
  c.fillRect(-26, -6, 52, 36);
  c.fillStyle = '#b33c50';
  c.beginPath();
  c.ellipse(4, jaw*1.06, 13, jaw*.45, -.15, 0, Math.PI*2);
  c.fill();
  const teeth = Math.min(6.4, jaw*.55);
  shape(c, `M${4-w} -4 L${w-2} -4 L${w-4} ${teeth*.6} Q0 ${teeth*1.4} ${6-w} ${teeth*.9}Z`, '#f8d7d6');
  c.restore();
  c.strokeStyle = '#6d1721';
  c.lineWidth = 1.6;
  c.stroke(mouth);
  shape(c, `M${-w-2} 0 Q0 ${lip-1.6} ${w+1} -2 L${w} 1 Q0 ${lip} ${-w} 1Z`, '#46101b');
  c.restore();
}

export function drawFaces(c: Pen, img: HTMLImageElement, editor: Face, designer: Face, friend: Face) {
  eye(c,img,editor,0);
  eye(c,img,editor,1);
  eye(c,img,designer,2);
  eye(c,img,designer,3);
  smile(c, editor, 1267, 444, -.42, 1.1, '#c95b3c');
  smile(c, designer, 1001, 330, -.39, .92, '#eb7853');
  // The pink-haired coworker has smiling, closed eyes in the painting.
  // Let the lashes lift just enough for a glance, returning to that expression.
  const glance = (1 - friend.eyes) * (.72 + .28 * friend.gaze);
  for (const [x, y, w] of [[1315, 199, 12], [1363, 173, 14]]) {
    c.save();
    c.translate(x, y);
    c.rotate(-.46);
    const h = 10 * glance;
    const opening = new Path2D(`M${-w} 1 Q0 -6 ${w} 1 Q1 ${2*h-5} ${-w} 1Z`);
    c.globalAlpha = Math.min(1,glance*2);
    c.clip(opening);
    c.fillStyle = '#ffe3d6';
    c.fillRect(-w,-3,2*w,18);
    const iris = -3 - friend.gaze*2;
    c.fillStyle = '#44172b';
    c.beginPath();
    c.ellipse(iris, 2, 6, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(iris - 2, .4, 1.25, 0, Math.PI*2);
    c.fill();
    c.restore();
  }
  smile(c, friend, 1353, 212, -.48, .94, '#f58668');
}
