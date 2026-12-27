/** Headless render target used by scripts/render.mjs (#shot=name). */
import { useEffect, useRef } from 'react';
import { Explorer } from './game';

export default function ShotView({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ex = new Explorer(ref.current!, { preserve: true });
    const show = (n: string) => {
      (window as any).__ready = false;
      ex.frame(n);
      let frames = 0;
      const obs = ex.stage.scene.onAfterRenderObservable.add(() => {
        if (++frames > (n === 'mine' ? 6 : 5)) { ex.stage.scene.onAfterRenderObservable.remove(obs); (window as any).__ready = true; }
      });
    };
    (window as any).__shot = show;
    (window as any).__explorer = ex;
    show(name);
    return () => ex.dispose();
  }, [name]);
  return <canvas ref={ref} style={{ width: '100vw', height: '100vh', display: 'block' }} />;
}
