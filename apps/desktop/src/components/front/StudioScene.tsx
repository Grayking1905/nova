import { useEffect, useRef } from 'react';
import studio from './nova-studio.png';
import { paintStudio } from './studioPaint';

// One shared 1672 × 941 artboard keeps gestures aligned through cover cropping and parallax.
export function StudioScene() {
  const image = useRef<HTMLImageElement>(null);
  const scene = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = image.current!;
    const canvas = scene.current!;
    const c = canvas.getContext('2d');
    if (!c) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, frame = 0, last = 0, elapsed = 0;
    function animate(now: number) {
      frame = requestAnimationFrame(animate);
      if (!c || now - last < 1000 / 60 - 1) return;
      elapsed += Math.min(42, now - last) / 1000;
      last = now;
      c.clearRect(865, 60, 555, 500);
      c.clearRect(1050, 625, 472, 212);
      paintStudio(c, img, elapsed);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) c?.clearRect(0, 0, canvas.width, canvas.height);
      else if (visible && !document.hidden && img.naturalWidth) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    img.addEventListener('load', sync);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      img.removeEventListener('load', sync);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
    };
  }, []);

  return <div className="nv-backdrop" aria-hidden="true">
    <div className="nv-studio">
      <img src={studio} alt="" fetchPriority="high" ref={image}/>
      <canvas width="1672" height="941" ref={scene}/>
    </div>
    <i/><i/><i/><i/><i/>
  </div>;
}
