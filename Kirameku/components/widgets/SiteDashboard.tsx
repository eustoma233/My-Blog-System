"use client";

import { useEffect, useState } from "react";

// 固定上线时间：2026-12-05 00:00:00（本地时区）
const UPTIME_START = new Date("2026-12-05T00:00:00").getTime();

export default function SiteDashboard() {
  const [timeStr, setTimeStr] = useState("");
  const [uptimeStr, setUptimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );

      // 从固定上线时间开始累积，每次刷新和跨过午夜都不会归零
      const diff = Math.max(0, now.getTime() - UPTIME_START);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setUptimeStr(`${days}天 ${hours}时 ${minutes}分 ${seconds}秒`);
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="md:col-span-12 rounded-3xl bg-black/40 backdrop-blur-xl border border-purple-500/20 shadow-[0_0_30px_-15px_rgba(168,85,247,0.5)] overflow-hidden flex flex-col md:flex-row items-stretch transition-all duration-500 h-auto md:h-20 group hover:border-purple-400/40">
      <div className="bg-black/70 text-white px-8 py-4 md:py-0 flex items-center justify-center font-mono text-2xl md:text-3xl font-black tracking-widest shadow-inner relative overflow-hidden group-hover:text-fuchsia-300 transition-colors">
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
        {timeStr || "00:00:00"}
        <div className="absolute left-0 right-0 top-1/2 h-px bg-black/50" />
      </div>

      <div className="flex-1 px-6 py-4 md:py-0 flex flex-wrap items-center justify-between gap-4 text-xs md:text-sm font-bold text-purple-100/75">
        <div className="flex items-center gap-2 w-full md:w-auto justify-center md:justify-start">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>
            系统已稳定运行：
            <span className="text-fuchsia-300 font-black">
              {uptimeStr}
            </span>
          </span>
        </div>

      </div>
    </div>
  );
}
