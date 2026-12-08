"use client";

import { useEffect, useRef } from "react";
import { useEffects } from "@/components/providers/EffectProvider";

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  size: number;
  imageIndex: number;
}

const TRAIL_IMAGES = [
  "/images/mouse-trail.png",
  "/images/mouse-trail-2.png",
] as const;

// 两张图的实际宽高比，用于绘制时保持比例
const TRAIL_ASPECTS = [641 / 523, 631 / 678] as const;

/**
 * 把黑底从拖尾图里剥离，只留下发光的蝴蝶和星点。
 * 这样 Canvas 内部不会叠加出不透明的黑块，视觉也更通透。
 */
function createLuminousSprite(image: HTMLImageElement): CanvasImageSource {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return image;

    ctx.drawImage(image, 0, 0);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = frame.data;

    for (let i = 0; i < data.length; i += 4) {
      const luma = Math.max(data[i], data[i + 1], data[i + 2]);
      const alpha = Math.max(0, (luma - 20) / 235);
      data[i + 3] = Math.round(data[i + 3] * alpha);
    }

    ctx.putImageData(frame, 0, 0);
    return canvas;
  } catch {
    // 极端情况下（如 Canvas 被安全策略污染）回退到原图
    return image;
  }
}

export default function MouseTrail() {
  const { mouseTrail } = useEffects();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<TrailParticle[]>([]);

  useEffect(() => {
    if (!mouseTrail) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites: Array<CanvasImageSource | undefined> = [];
    TRAIL_IMAGES.forEach((src, index) => {
      const image = new Image();
      image.onload = () => {
        sprites[index] = createLuminousSprite(image);
      };
      image.src = src;
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let rafId = 0;
    let running = false;
    let lastFrame = 0;
    let lastX = -100;
    let lastY = -100;
    let lastSpawn = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
    };

    const animate = (now: number) => {
      if (!lastFrame) lastFrame = now;
      const delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const particle of particles.current) {
        particle.life += delta * 1000;
        particle.x += particle.vx * delta * 60;
        particle.y += particle.vy * delta * 60;
        particle.rotation += particle.spin * delta;

        const progress = particle.life / particle.maxLife;
        const alpha = Math.pow(Math.max(0, 1 - progress), 1.5) * 0.82;
        if (alpha <= 0) continue;

        const sprite = sprites[particle.imageIndex];
        if (!sprite) continue;

        const w = particle.size * (0.75 + progress * 0.8);
        const h = w * TRAIL_ASPECTS[particle.imageIndex];

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
        ctx.restore();
      }

      particles.current = particles.current.filter(
        (particle) => particle.life < particle.maxLife
      );

      if (particles.current.length > 0) {
        rafId = requestAnimationFrame(animate);
      } else {
        running = false;
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const startLoop = () => {
      if (running) return;
      running = true;
      lastFrame = 0;
      rafId = requestAnimationFrame(animate);
    };

    const spawn = (x: number, y: number) => {
      const imageIndex = Math.random() < 0.72 ? 0 : 1;
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.12 + Math.random() * 0.45;
      const isTrailTwo = imageIndex === 1;

      particles.current.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed + 0.03,
        vy: Math.sin(angle) * speed - 0.18,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.4,
        life: 0,
        maxLife: 620 + Math.random() * 520,
        size: isTrailTwo ? 22 + Math.random() * 12 : 13 + Math.random() * 9,
        imageIndex,
      });

      if (particles.current.length > 85) {
        particles.current.splice(0, particles.current.length - 85);
      }
      startLoop();
    };

    const handleMove = (event: MouseEvent) => {
      const now = performance.now();
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      const movedEnough = dx * dx + dy * dy > 20;

      if (now - lastSpawn < 26) return;
      if (!movedEnough && now - lastSpawn < 48) return;

      lastX = event.clientX;
      lastY = event.clientY;
      lastSpawn = now;
      spawn(event.clientX, event.clientY);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      running = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMove);
      particles.current = [];
      ctx.clearRect(0, 0, width, height);
    };
  }, [mouseTrail]);

  if (!mouseTrail) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9997] mix-blend-screen"
    />
  );
}
