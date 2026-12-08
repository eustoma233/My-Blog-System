"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useEffects } from "@/components/providers/EffectProvider";

const CLICK_IMAGE = "/images/click-effect.png";

export default function ClickEffect() {
  const pathname = usePathname();
  const { clickEffect } = useEffects();
  const layerRef = useRef<HTMLDivElement>(null);
  const disabled = pathname?.startsWith("/garden/") || !clickEffect;

  useEffect(() => {
    if (disabled) return;
    const layer = layerRef.current;
    if (!layer) return;

    // 预加载，避免第一次点击时蝴蝶还没解码
    const preload = new Image();
    preload.src = CLICK_IMAGE;

    const timers = new Set<number>();

    const spawn = (x: number, y: number) => {
      const count = 4 + Math.floor(Math.random() * 2); // 4~5 只
      const baseRotation = Math.random() * 360;

      for (let i = 0; i < count; i++) {
        const image = document.createElement("img");
        image.src = CLICK_IMAGE;
        image.alt = "";
        image.draggable = false;
        image.className =
          "pointer-events-none select-none absolute object-contain will-change-transform mix-blend-screen";

        const size = 30 + Math.random() * 18;
        image.style.width = `${size}px`;
        image.style.height = "auto";
        image.style.left = `${x}px`;
        image.style.top = `${y}px`;
        image.style.transformOrigin = "center";
        image.style.mixBlendMode = "screen";
        image.style.setProperty("-webkit-mask-image", `url("${CLICK_IMAGE}")`);
        image.style.setProperty("mask-image", `url("${CLICK_IMAGE}")`);
        image.style.setProperty("-webkit-mask-mode", "luminance");
        image.style.setProperty("mask-mode", "luminance");
        image.style.setProperty("-webkit-mask-size", "contain");
        image.style.setProperty("mask-size", "contain");
        image.style.setProperty("-webkit-mask-repeat", "no-repeat");
        image.style.setProperty("mask-repeat", "no-repeat");
        image.style.setProperty("-webkit-mask-position", "center");
        image.style.setProperty("mask-position", "center");

        const angle =
          (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.8;
        const distance = 16 + Math.random() * 26;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance - 4;
        const startRotation =
          baseRotation + (Math.random() - 0.5) * 40;
        const endRotation = startRotation + (Math.random() - 0.5) * 100;

        layer.appendChild(image);

        const duration = 780 + Math.random() * 220;
        const animation = image.animate(
          [
            {
              transform: `translate(-50%, -50%) translate(0px, 0px) scale(0.45) rotate(${startRotation}deg)`,
              opacity: 0,
            },
            {
              transform: `translate(-50%, -50%) translate(${dx * 0.35}px, ${dy * 0.35}px) scale(0.8) rotate(${startRotation + (endRotation - startRotation) * 0.35}deg)`,
              opacity: 0.92,
              offset: 0.25,
            },
            {
              transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(1.05) rotate(${endRotation}deg)`,
              opacity: 0,
            },
          ],
          {
            duration,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "forwards",
          }
        );

        const remove = () => {
          window.clearTimeout(timer);
          timers.delete(timer);
          image.remove();
        };
        const timer = window.setTimeout(remove, duration + 140);
        timers.add(timer);
        animation.finished.then(remove).catch(remove);
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return;
      spawn(event.clientX, event.clientY);
    };

    window.addEventListener("mousedown", handleMouseDown, { passive: true });

    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      layer.replaceChildren();
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
    />
  );
}
