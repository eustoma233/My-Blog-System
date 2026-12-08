"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBar() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit() {
    const keyword = value.trim();
    if (!keyword) return;

    // 保留原有花园暗号，其他关键词进入文章搜索页
    if (keyword === "5201314") {
      localStorage.setItem("garden-unlock", "true");
      router.push("/garden");
      setValue("");
      return;
    }

    router.push(`/posts?search=${encodeURIComponent(keyword)}`);
    setValue("");
  }

  return (
    <div className="w-full max-w-2xl mx-auto mb-10">
      <form
        className="relative group"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <input
          type="text"
          className="w-full pl-14 pr-6 py-4 bg-black/40 backdrop-blur-xl border border-purple-500/20 rounded-3xl shadow-[0_0_30px_-15px_rgba(168,85,247,0.5)] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/40 focus:border-purple-400/50 text-white transition-all placeholder-purple-200/40 font-medium text-lg"
          placeholder="输入暗号探索更多..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;

            // 中文输入法组合阶段的回车不应直接提交
            if (e.nativeEvent.isComposing) {
              e.preventDefault();
              return;
            }

            e.preventDefault();
            handleSubmit();
          }}
          enterKeyHint="search"
          autoComplete="off"
          spellCheck="false"
        />
        <button
          type="submit"
          className="absolute inset-y-0 left-0 pl-5 flex items-center z-10 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 text-purple-300/60 group-focus-within:text-fuchsia-400 transition-colors"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </form>
    </div>
  );
}
