type Interval = readonly [number, number];

export const sceneDuration = 16;

// Zero velocity and acceleration at both ends of a reach.
function ease(x: number) {
  const u = Math.max(0, Math.min(1, x));
  return Math.min(1, u * u * u * (10 + u * (6 * u - 15)));
}

function cue(t: number, start: number, end: number, attack = .22, release = attack) {
  return ease((t - start) / attack) * ease((end - t) / release);
}

function blink(t: number, times: number[]) {
  return times.reduce((amount, time) => Math.max(amount, cue(t, time, time + .245, .085, .14)), 0);
}

function speech(t: number, lines: Interval[]) {
  const line = lines.find(([start, end]) => start <= t && t <= end);
  const age = line ? t - line[0] : 0;
  const voice = line ? cue(t, ...line, .15, .19) : 0;
  const beat = Math.sin(age * 17 + .64 * Math.sin(age * 8));
  return {
    open: voice * (.54 + beat * .3 + .16 * Math.sin(age * 10)),
    round: voice * (.5 + .5 * Math.cos(age * 12)),
  };
}

// Three visible fingertips. A short downstroke, contact and a slower release.
// Keep small hesitations between words instead of a repeating sinusoidal run.
const strokes = [
  [1.28, 1], [1.51, 0], [1.69, 1], [2.02, 2], [2.21, 0],
  [2.78, 1], [2.98, 0], [3.23, 2], [3.5, 1],
  [10.91, 0], [11.12, 2], [11.33, 1], [11.61, 0],
  [12.34, 2], [12.61, 1], [12.8, 0], [13.07, 1], [13.52, 0], [13.77, 1],
] as const;

export function studioMotion(seconds: number) {
  const t = seconds % sceneDuration;
  const typing = cue(t, .42, 4.63, .79, .83) + cue(t, 10, 14.96, .84, .86);
  const fingers = [0, 0, 0];
  for (const [time, finger] of strokes) {
    if (t >= time && t < time + .24) fingers[finger] = cue(t, time, time + .24, .082, .13);
  }
  const keys = Math.max(...fingers);
  const laugh = cue(t, 6.8, 8.4) + cue(t, 14.95, 15.93);
  const lookUp = cue(t, 4.06, 10.02, .18, .21) + cue(t, 14.38, 15.94, .17, .24);
  const toast = cue(t, 1.46, 4.81, 1.15, 1.61) + cue(t, 8.24, 12.58, 1.52, 1.94);
  return {
    editor: {
      eyes: blink(t, [.38, 4.05, 8.55, 9.87, 13.38, 15.5]),
      gaze: lookUp,
      mouth: speech(t, [[4.41, 5.3], [5.48, 6.6], [11.85, 12.35], [12.54, 13.45]]),
    },
    designer: {
      eyes: blink(t, [1.82, 5.8, 9.04, 12.8, 13.11]),
      gaze: cue(t, 2.7, 4.7) + cue(t, 7.4, 10.2),
      mouth: speech(t, [[.1, 1.48], [1.65, 2.28], [8.63, 9.35], [9.53, 10.8], [14, 14.78]]),
    },
    friend: {
      eyes: Math.max(blink(t, [1.2, 4.91, 10.04, 13.8]), laugh),
      gaze: cue(t, 2.12, 4.05) + cue(t, 8, 11),
      mouth: speech(t, [[2.53, 3.85], [6.81, 8.42], [11.02, 11.62], [14.92, 15.9]]),
    },
    wave: cue(t, .1, 2.4, .65) + cue(t, 6.65, 8.84, .65) + cue(t, 13.52, 15.95, .76),
    toast,
    typing, keys, fingers,
    // A tiny weight transfer follows the fingers across the keyboard.
    wrist: typing ? typing * (1.8 * Math.sin(t * 3.4) + 1.2 * Math.sin(t * 5)) : 0,
  };
}

export type Face = ReturnType<typeof studioMotion>['editor'];
export type Pose = ReturnType<typeof studioMotion>;
