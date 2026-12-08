"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Loader2, Search, AlertCircle } from "lucide-react";
import PostCard, { type PostOut } from "@/components/posts/PostCard";
import { getCategories, getPosts, type CategoryItem } from "@/app/api";

const PAGE_SIZE = 12;
// 后端 /api/posts 暂不支持 search 参数，搜索时先取最多 200 篇在前端过滤
const SEARCH_FETCH_SIZE = 200;

export default function PostsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="w-8 h-8 text-fuchsia-400 animate-spin" />
        </div>
      }
    >
      <PostsPageContent />
    </Suspense>
  );
}

function PostsPageContent() {
  const searchParams = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim();
  const isSearching = searchQuery.length > 0;

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [posts, setPosts] = useState<PostOut[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 只让最后一次请求写入状态，避免旧请求覆盖新分类的数据
  const requestSeq = useRef(0);

  // 当前筛选条件的唯一标识；请求完成后才记录，加载状态由它推导
  const queryKey = `${activeCategory ?? ""}|${searchQuery}|${retryCount}`;
  const loading = loadingMore || loadedQueryKey !== queryKey;

  // 获取分类
  useEffect(() => {
    let mounted = true;

    getCategories()
      .then((data) => {
        if (!mounted) return;
        const sorted = [...data].sort((a, b) => a.sort - b.sort);
        setCategories(sorted);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  // 切换分类：加载状态由 queryKey 推导，避免在 effect 内同步 setState
  const selectCategory = (category: string | null) => {
    if (category === activeCategory) return;
    requestSeq.current += 1;
    setPage(1);
    setActiveCategory(category);
  };

  // 获取文章
  useEffect(() => {
    const seq = ++requestSeq.current;
    const key = `${activeCategory ?? ""}|${searchQuery}|${retryCount}`;
    const terms = searchQuery
      .toLocaleLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    getPosts({
      status: "published",
      page: 1,
      // 搜索时后端取最多 200 篇，再在前端按关键词过滤
      size: isSearching ? SEARCH_FETCH_SIZE : PAGE_SIZE,
      ...(activeCategory ? { category: activeCategory } : {}),
    })
      .then((data) => {
        if (seq !== requestSeq.current) return;

        if (isSearching) {
          setPosts(
            data.filter((post) => {
              const haystack = [
                post.title,
                post.description,
                post.category,
                ...(post.tags ?? []),
              ]
                .join(" ")
                .toLocaleLowerCase();
              return terms.every((term) => haystack.includes(term));
            })
          );
          setHasMore(false);
        } else {
          setPosts(data);
          setHasMore(data.length === PAGE_SIZE);
        }

        setLoadError(false);
        setLoadedQueryKey(key);
      })
      .catch(() => {
        if (seq !== requestSeq.current) return;
        setPosts([]);
        setHasMore(false);
        setLoadError(true);
        setLoadedQueryKey(key);
      });
  }, [activeCategory, isSearching, searchQuery, retryCount]);

  const handleRetry = () => {
    requestSeq.current += 1;
    setLoadError(false);
    setRetryCount((count) => count + 1);
  };

  const handleLoadMore = () => {
    if (loading || isSearching) return;

    const seq = ++requestSeq.current;
    const next = page + 1;
    setLoadingMore(true);

    getPosts({
      status: "published",
      page: next,
      size: PAGE_SIZE,
      ...(activeCategory ? { category: activeCategory } : {}),
    })
      .then((data) => {
        if (seq !== requestSeq.current) return;
        setPage(next);
        setPosts((prev) => {
          const existingIds = new Set(prev.map((post) => post.id));
          return [...prev, ...data.filter((post) => !existingIds.has(post.id))];
        });
        setHasMore(data.length === PAGE_SIZE);
      })
      .catch(() => {})
      .finally(() => {
        setLoadingMore(false);
      });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
      {/* 页头 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-6 md:mb-10"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-1 md:mb-2">
          <BookOpen className="w-5 h-5 md:w-7 md:h-7 text-fuchsia-400" />
          <h1 className="text-xl md:text-3xl font-bold text-white">
            文章
          </h1>
        </div>
        <p className="text-sm md:text-base text-purple-100/60 ml-7 md:ml-10">
          记录技术探索、学术研究与生活感悟
        </p>
      </motion.div>

      {/* 搜索状态 */}
      {isSearching && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-5 md:mb-8 flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-2xl border border-fuchsia-500/20 bg-black/35 px-4 py-3 backdrop-blur-xl"
        >
          <Search className="w-4 h-4 flex-shrink-0 text-fuchsia-400" />
          <p className="text-sm md:text-base text-purple-100/70">
            搜索
            <span className="mx-1 break-all font-medium text-white">
              “{searchQuery}”
            </span>
          </p>
          <span className="text-xs text-purple-200/45 md:text-sm">
            {loading
              ? "正在检索..."
              : loadError
                ? "加载失败"
                : `找到 ${posts.length} 篇`}
          </span>
          <Link
            href="/posts"
            className="ml-auto text-xs text-fuchsia-300/80 transition-colors hover:text-white md:text-sm"
          >
            清除搜索
          </Link>
        </motion.div>
      )}

      {/* 分类筛选 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mb-5 md:mb-8 flex flex-wrap gap-1.5 md:gap-2"
      >
        <FilterTab
          label="全部"
          count={null}
          active={activeCategory === null}
          onClick={() => selectCategory(null)}
        />
        {categories.map((cat) => (
          <FilterTab
            key={cat.id}
            label={cat.name}
            count={cat.post_count}
            active={activeCategory === cat.slug}
            onClick={() => selectCategory(cat.slug)}
          />
        ))}
      </motion.div>

      {/*
        文章列表容器始终挂载。
        之前把整棵列表放进 loading/posts 条件分支，每次请求都会让
        AnimatePresence 连同卡片一起卸载、重建，enter/exit 动画就会反复播放。
        现在只有卡片本身按 key 进入/退出，列表容器不再被销毁。
      */}
      <div className="relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <PostCard post={post} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {loading && posts.length === 0 && (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-8 h-8 text-fuchsia-400 animate-spin" />
          </div>
        )}

        {!loading && loadError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-purple-200/50"
          >
            <AlertCircle className="w-12 h-12 mb-4 text-red-300/60" />
            <p className="text-purple-100/80">文章加载失败</p>
            <p className="mt-2 text-xs text-purple-200/40">
              请确认后端服务已启动，或稍后重试。
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 px-5 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-purple-500/20 text-sm text-purple-100/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-400/50 hover:text-white"
            >
              重新加载
            </button>
          </motion.div>
        )}

        {!loading && !loadError && posts.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-purple-200/50"
          >
            <BookOpen className="w-12 h-12 mb-4 opacity-40" />
            <p>
              {isSearching
                ? `没有找到与 “${searchQuery}” 匹配的文章`
                : "暂无文章"}
            </p>
            {isSearching && (
              <Link
                href="/posts"
                className="mt-5 rounded-2xl border border-purple-500/20 bg-black/40 px-5 py-2 text-sm text-purple-100/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-400/50 hover:text-white"
              >
                查看全部文章
              </Link>
            )}
          </motion.div>
        )}
      </div>

      {/* 加载更多 */}
      {hasMore && posts.length > 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-center mt-10"
        >
          <button
            type="button"
            onClick={handleLoadMore}
            className="px-5 py-2 md:px-8 md:py-3 rounded-2xl bg-black/40 backdrop-blur-xl border border-purple-500/20 text-sm md:text-base text-purple-100/80 hover:border-purple-400/50 hover:text-white hover:shadow-[0_0_30px_-8px_rgba(168,85,247,0.5)] transition-all duration-300 hover:-translate-y-0.5"
          >
            加载更多
          </button>
        </motion.div>
      )}

      {/* 加载中指示器（加载更多时） */}
      {loading && posts.length > 0 && (
        <div className="flex justify-center mt-10">
          <Loader2 className="w-6 h-6 text-fuchsia-400 animate-spin" />
        </div>
      )}
    </div>
  );
}

/* ---------- 分类标签组件 ---------- */

function FilterTab({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number | null;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative px-3 py-1.5 md:px-5 md:py-2 rounded-2xl text-xs md:text-sm font-medium transition-all duration-300 ${
        active
          ? "text-white shadow-lg shadow-fuchsia-500/25"
          : "text-purple-100/70 bg-black/40 backdrop-blur-xl border border-purple-500/20 hover:border-purple-400/50 hover:text-white"
      }`}
    >
      {active && (
        <motion.div
          layoutId="activeCategoryBg"
          className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-500 shadow-[0_0_25px_-5px_rgba(217,70,239,0.7)]"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
      <span className="relative z-10">
        {label}
        {count !== null && count > 0 && (
          <span
            className={`ml-1.5 text-xs ${
              active ? "text-white/70" : "text-purple-200/50"
            }`}
          >
            {count}
          </span>
        )}
      </span>
    </button>
  );
}
