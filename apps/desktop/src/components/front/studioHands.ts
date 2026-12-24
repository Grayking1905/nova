import { shape } from './studioFaces';
import type { Pose } from './studioMotion';

type Pen = CanvasRenderingContext2D;
const contour = '#361226';

// Hand, handle and cup retain their painted highlights as one rigid grip.
// Only the short section between the grip and cuff needs a new contour.
const grip = new Path2D(`M895 467 Q890 448 898 444 L900 432 Q900 428 924 423
  Q929 413 941 422 L945 424 L945 418 Q972 409 1003 418 L1003 489
  Q999 500 947 492 L946 482 L943 481 Q943 486 928 489 Q924 504 902 500Z`);

export function drawToast(c: Pen, img: HTMLImageElement, lift: number) {
  if (!lift) return;
  const dx = 4.4 * lift, dy = -9.5 * lift;
  c.save();
  c.globalAlpha = Math.min(1, lift * 7);
  const hoodie = c.createLinearGradient(913, 449, 994, 493);
  hoodie.addColorStop(0, '#45205a');
  hoodie.addColorStop(.6, '#28103e');
  hoodie.addColorStop(1, '#301343');
  // Paint only the narrow strip revealed under the raised cup.
  shape(c, 'M892 454 L898 428 L935 429 L949 458 L1004 473 L1004 493 Q982 500 944 493 L944 486 L925 493 L921 499 L893 479Z', hoodie);
  const cord = c.createLinearGradient(975,484,978,504);
  cord.addColorStop(0,'#754376');
  cord.addColorStop(1,'#a26994');
  shape(c, 'M974 480 L981 480 L981 504 L974 504Z', cord);
  // Keep the original cuff, elbow shading and outline. Only bridge the
  // gap between the palm and the top of the exposed wrist.
  const wrist = c.createLinearGradient(898,483,918,494);
  wrist.addColorStop(0,'#da6b46');
  wrist.addColorStop(.68,'#ca563b');
  wrist.addColorStop(1,'#9e392e');
  shape(c, `M889 489 L${896+dx} ${467+dy} L${926+dx} ${481+dy} Q923 493 918 504 Q894 504 889 489Z`, wrist);
  shape(c, `M887 491 Q892 477 ${895+dx} ${466+dy} L${897+dx} ${467+dy} Q894 479 887 491`, '#ffb96d');
  c.translate(dx,dy);
  c.clip(grip);
  c.drawImage(img, 886, 410, 122, 96, 886, 410, 122, 96);
  c.restore();
}

// The wrist is the pivot. One small lift and a slower settling gesture.
const victory = new Path2D('M1198 177 L1192 148 Q1191 137 1203 136 Q1207 127 1212 128 L1202 85 Q1203 75 1209 81 L1224 124 L1227 124 L1236 83 Q1241 75 1244 85 L1240 139 Q1250 161 1229 179 L1222 190 Q1200 194 1198 177Z');
export function drawWave(c: Pen, img: HTMLImageElement, t: number, strength: number) {
  const angle = strength * (.065 * Math.sin(t * 5) + .025);
  if (!angle) return;
  c.save();
  c.globalAlpha = Math.min(1, Math.abs(angle) * 110);
  c.save();
  c.clip(victory);
  const sky = c.createLinearGradient(0, 75, 0, 183);
  sky.addColorStop(0, '#cf63cb');
  sky.addColorStop(.62, '#de70d5');
  sky.addColorStop(1, '#ff7dc9');
  c.fillStyle = sky;
  c.fillRect(1189, 74, 65, 105);
  shape(c, 'M1189 99 L1252 91 L1252 98 L1189 106Z', '#492258');
  c.restore();
  c.translate(1210, 188);
  c.rotate(angle);
  c.translate(-1210, -188);
  c.clip(victory);
  c.drawImage(img, 1188, 75, 65, 125, 1188, 75, 65, 125);
  c.restore();
}

function revealDesk(c: Pen) {
  c.save();
  // Keep the painted desk and mouse outline outside the hand silhouette.
  c.clip(new Path2D('M1243 780 L1271 731 L1318 711 L1379 729 L1418 722 L1424 785 L1360 789 L1288 799 L1236 784Z'));
  // Fill the small area hidden by the resting hand, keeping the mouse stationary.
  shape(c, 'M1243 776 L1273 731 L1308 718 L1379 731 L1416 758 L1396 786 L1333 790 L1282 806Z', '#3b183e');
  shape(c, 'M1300 743 L1304 717 L1323 710 L1427 725 L1423 772 L1357 754Z', '#813319');
  shape(c, 'M1234 803 Q1241 765 1294 752 Q1357 746 1356 793 Q1320 816 1261 817 Q1234 817 1234 803Z', '#361248', '#210f2b');
  const gloss = c.createLinearGradient(1240, 762, 1327, 794);
  gloss.addColorStop(0, '#ffcbef');
  gloss.addColorStop(.38, '#c574d2');
  gloss.addColorStop(1, '#703696');
  shape(c, 'M1235 803 Q1252 754 1301 751 Q1347 749 1354 783 Q1279 821 1235 803Z', gloss, '#35123c');
  shape(c, 'M1250 807 Q1264 767 1307 752 Q1266 771 1252 808Z', '#402047');
  shape(c, 'M1260 780 Q1269 767 1275 770 Q1277 774 1266 782Z', '#422553');
  c.restore();
}

function forearm(c: Pen, dx: number, dy: number) {
  const x = 1403 + dx, y = 756 + dy;
  const tone = c.createLinearGradient(0, y-29, 0, y+29);
  tone.addColorStop(0, '#f0894b');
  tone.addColorStop(.38, '#ce5c40');
  tone.addColorStop(1, '#9e3b30');
  // The sleeve follows the elbow, so the arm extension never stretches the wrist.
  const cuff = 1450 + dx * .57;
  shape(c, `M${x-12} ${y-20} Q${cuff-22} ${y-27} 1467 715 L1456 780 Q${cuff-14} 784 ${x-10} ${y+23}Z`, tone, contour);
  shape(c, `M${x-3} ${y-21} Q${cuff-22} ${y-28} 1467 715 Q${cuff} ${y-19} ${x+4} ${y-14}Z`, '#ffbe6c');
  const rim = c.createLinearGradient(0, 687, 0, 782);
  rim.addColorStop(0, '#ffad2f');
  rim.addColorStop(.47, '#fa8016');
  rim.addColorStop(1, '#af3d0c');
  shape(c, `M${cuff} ${y-30} Q${cuff+18} ${y-59} 1480 682 L1491 772 Q${cuff+41} 786 ${cuff+21} 781 Q${cuff+23} ${y-9} ${cuff} ${y-30}Z`, rim, '#682211');
  shape(c, `M${cuff} ${y-30} Q${cuff+16} ${y-55} 1457 686 Q${cuff+32} ${y-49} ${cuff+5} ${y-26}Z`, '#ffcc56');
  shape(c, `M${cuff+21} ${y-41} Q${cuff+57} ${y-50} 1463 694 Q${cuff+49} ${y-40} ${cuff+46} ${y-18}Z`, '#dd5615');
  shape(c, `M${cuff+17} ${y-36} Q${cuff+46} ${y-18} ${cuff+38} 780 Q${cuff+43} ${y-21} ${cuff+17} ${y-36}Z`, '#a94714');
}

// Separate the painted fingers at their knuckles, keeping the gold rings,
// nail polish and sunset rim light from the illustration during every stroke.
const digits = [
  { x:1284, y:739, clip:new Path2D('M1245 772 L1273 731 L1299 721 L1305 737 L1283 750 Q1257 789 1250 780 L1250 775 L1245 775Z') },
  { x:1308, y:742, clip:new Path2D('M1265 782 Q1284 748 1296 740 Q1313 728 1332 730 L1333 747 L1309 754 Q1277 791 1265 786Z') },
  { x:1330, y:756, clip:new Path2D('M1291 791 Q1300 777 1320 753 L1356 739 L1365 764 L1330 771 Q1296 801 1291 791Z') },
];
const palm = new Path2D(`M1272 734 Q1297 724 1317 712 Q1342 720 1379 731 Q1390 720 1402 731
  Q1419 741 1420 763 L1414 783 Q1395 787 1390 781 Q1371 789 1341 769
  L1328 770 L1322 760 L1334 748 L1312 754 L1300 746 L1304 736 L1284 744Z`);
const pens = new Path2D('M1462 698 L1498 693 L1512 803 L1450 810 L1435 761 L1443 757 L1441 747 L1453 744 L1458 755 L1464 755 L1471 774Z');

export function drawTyping(c: Pen, img: HTMLImageElement, pose: Pose) {
  const {typing, wrist, fingers, keys} = pose;
  if (!typing) return;
  const dx = -164 * typing + wrist;
  const dy = -10 * typing - 16 * Math.sin(Math.PI * typing) + .65 * keys;
  c.save();
  c.globalAlpha = Math.min(1, typing * 36);
  revealDesk(c);
  forearm(c, dx, dy);
  c.save();
  c.globalAlpha = .26 * typing ** 5;
  c.fillStyle = '#521356';
  c.beginPath();
  c.ellipse(1141 + wrist, 772, 60, 6 + keys, -.06, 0, Math.PI*2);
  c.fill();
  c.restore();
  c.save();
  c.translate(dx,dy);
  // Wrist turns slightly inward on approach. Fingertips settle over distinct keys.
  c.translate(1401,756);
  c.rotate(.021 * typing);
  c.translate(-1401,-756);
  for (const [i, digit] of digits.entries()) {
    const pressure = fingers[i] + .12 * fingers[1 - (i % 2)];
    const curl = ([.083, .109, .165][i] * typing) - .137 * pressure;
    c.save();
    c.translate(digit.x, digit.y);
    c.rotate(curl);
    c.translate(-digit.x,-digit.y);
    c.clip(digit.clip);
    c.drawImage(img,1243,712,128,89,1243,712,128,89);
    c.restore();
  }
  c.clip(palm);
  c.drawImage(img,1268,706,160,84,1268,706,160,84);
  c.restore();
  c.clip(pens);
  c.drawImage(img,1430,690,85,125,1430,690,85,125);
  c.restore();
}
