"use client";

import { useBackground } from "@/components/providers/BackgroundProvider";
import { siteConfig } from "@/siteConfig";

export default function BackgroundRenderer() {
  const { bgImage, bgBlur } = useBackground();

  return (
    <div className="fixed inset-0 -z-10 h-lvh bg-black">
      {siteConfig.useGradient ? (
        <div
          className="absolute inset-0 gradient-background"
          style={{
            backgroundImage: `linear-gradient(135deg, ${siteConfig.themeColors.join(", ")})`,
          }}
        />
      ) : (
        <div
          className="absolute inset-0 bg-fixed bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${bgImage || siteConfig.bgImages[0]})`,
          }}
        />
      )}

      {/* 暗色遮罩：位于背景之上、页面内容之下 */}
      <div className="absolute inset-0 bg-black/50" />

      {!siteConfig.useGradient && bgBlur > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: `blur(${bgBlur}px)`,
            WebkitBackdropFilter: `blur(${bgBlur}px)`,
          }}
        />
      )}
    </div>
  );
}
