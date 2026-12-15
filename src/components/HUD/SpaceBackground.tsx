import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
  hue: string;
}

export function SpaceBackground({ animated = true }: { animated?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const palette = ['#d8f8ff', '#00e5ff', '#39ff14', '#8be9fd'];
    const stars: Star[] = Array.from({ length: 140 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.25 + Math.random() * 0.9,
      size: 0.7 + Math.random() * 1.8,
      speed: 0.2 + Math.random() * 0.85,
      hue: palette[Math.floor(Math.random() * palette.length)],
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle glowing nebula clouds
      const neb1 = ctx.createRadialGradient(width * 0.2, height * 0.28, 20, width * 0.2, height * 0.28, width * 0.35);
      neb1.addColorStop(0, 'rgba(0, 229, 255, 0.08)');
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      const neb2 = ctx.createRadialGradient(width * 0.78, height * 0.72, 20, width * 0.78, height * 0.72, width * 0.32);
      neb2.addColorStop(0, 'rgba(57, 255, 20, 0.055)');
      neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      for (const star of stars) {
        if (animated) {
          star.x -= star.speed * star.z;
          if (star.x < -4) {
            star.x = width + 4;
            star.y = Math.random() * height;
          }
        }

        ctx.globalAlpha = 0.35 + star.z * 0.6;
        ctx.fillStyle = star.hue;
        ctx.fillRect(star.x, star.y, star.size * star.z, star.size * star.z);

        // Slight motion streak for fast foreground stars
        if (star.z > 0.85) {
          ctx.globalAlpha = 0.18;
          ctx.fillRect(star.x + 2, star.y, 7 * star.z, 1);
        }
      }
      ctx.globalAlpha = 1;

      if (animated) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [animated]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
