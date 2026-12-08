"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// 本地文案库：5 条星空/蝴蝶/水的古诗词 + 5 条 C++/Python/AI 技术感悟
const quotes = [
  "纤云弄巧，飞星传恨，银汉迢迢暗度。",
  "穿花蛱蝶深深见，点水蜻蜓款款飞。",
  "星垂平野阔，月涌大江流。",
  "庄生晓梦迷蝴蝶，望帝春心托杜鹃。",
  "春江潮水连海平，海上明月共潮生。",
  "C++ 的 RAII 不只是管理内存，更是把资源生命周期写进类型系统。",
  "Python 的生成器让数据像水一样按需流过内存，而不是一次灌满。",
  "训练 AI 没有魔法：数据质量决定上限，损失函数只是路标。",
  "C++ 模板元编程的尽头不是炫技，而是让错误在编译期暴露。",
  "Python 的 GIL 限制的是同一进程内的并行，不是异步 I/O 的想象力。",
];

function randomQuoteIndex(except?: number) {
  if (quotes.length <= 1) return 0;
  const candidates = quotes
    .map((_, index) => index)
    .filter((index) => index !== except);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export default function DogDiary() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // 页面加载后随机抽取一条；放到 rAF 中避免 SSR 与客户端首帧文案不一致
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setQuoteIndex(randomQuoteIndex());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const refreshQuote = () => {
    setQuoteIndex((prev) => randomQuoteIndex(prev));
  };

  const quote = quotes[quoteIndex];

  return (
    <>
      <div
        onClick={() => setShowModal(true)}
        className="w-full h-[160px] md:h-[220px] rounded-3xl bg-black/40 backdrop-blur-xl border border-purple-500/20 shadow-[0_0_30px_-15px_rgba(168,85,247,0.5)] p-3 md:p-6 flex flex-col justify-between transition-all duration-500 hover:scale-[1.01] hover:border-purple-400/50 hover:shadow-[0_0_45px_-10px_rgba(168,85,247,0.55)] cursor-pointer group overflow-hidden"
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-pink-300 tracking-widest uppercase bg-pink-500/15 border border-pink-500/20 px-2 py-0.5 rounded-sm shadow-sm">
              代码与诗意
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                refreshQuote();
              }}
              title="换一条"
              className="p-1.5 rounded-lg text-purple-200/50 hover:text-pink-300 hover:bg-pink-500/10 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-purple-50/90 font-medium leading-relaxed line-clamp-5 transition-colors duration-700">
            {quote}
          </p>
        </div>
        <p className="text-[10px] text-purple-200/50 mt-3 self-end">
          点击查看全文
        </p>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md glass-card p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">
                  代码与诗意
                </h3>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  title="关闭"
                  className="p-1.5 rounded-lg text-purple-200/50 hover:text-white hover:bg-purple-500/10 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-base text-purple-50/90 font-medium leading-relaxed mb-6">
                {quote}
              </p>
              <button
                type="button"
                onClick={refreshQuote}
                className="w-full py-2.5 rounded-xl bg-pink-500 text-white font-bold text-sm hover:bg-pink-600 transition-colors"
              >
                换一条
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
