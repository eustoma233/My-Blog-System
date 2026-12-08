"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Download,
  ExternalLink,
  FolderGit2,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { getProjects, type ProjectItem } from "@/app/api";

interface ProjectView {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  techStack: string[];
  links: {
    github?: string;
    gitee?: string;
    live?: string;
  };
  status: string;
  statusLabel: string;
}

const STATUS_LABELS: Record<string, string> = {
  active: "维护中",
  developing: "开发中",
  archived: "已归档",
};

const STATUS_STYLES: Record<string, string> = {
  active: "border-emerald-300/40 bg-emerald-500/20 text-emerald-50",
  developing: "border-amber-300/40 bg-amber-500/20 text-amber-50",
  archived: "border-slate-300/40 bg-slate-600/30 text-slate-50",
};

const DOWNLOAD_EXTENSIONS = /\.(exe|msi|zip|7z|rar|apk|dmg|pkg)$/i;

function normalizeLink(value: string): string | undefined {
  const link = value?.trim();
  if (!link) return undefined;
  if (/^https?:\/\//i.test(link)) return link;
  if (link.startsWith("/") && !link.startsWith("//")) return link;
  return undefined;
}

function normalizeCover(value: string): string {
  const cover = value?.trim();
  if (!cover) return "";
  if (
    /^(https?:)?\/\//i.test(cover) ||
    cover.startsWith("/") ||
    cover.startsWith("data:")
  ) {
    return cover;
  }
  return `/${cover}`;
}

function mapProject(item: ProjectItem): ProjectView {
  return {
    id: item.id,
    name: item.name,
    description: item.description || "暂无项目描述",
    coverImage: normalizeCover(item.cover_image),
    techStack: Array.isArray(item.tech_stack) ? item.tech_stack : [],
    links: {
      github: normalizeLink(item.link_github),
      gitee: normalizeLink(item.link_gitee),
      live: normalizeLink(item.link_live),
    },
    status: item.status,
    statusLabel:
      item.status_label?.trim() ||
      STATUS_LABELS[item.status] ||
      "进行中",
  };
}

function isDownloadLink(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  const path = url.split("#")[0].split("?")[0];
  return DOWNLOAD_EXTENSIONS.test(path);
}

function getDownloadName(url: string): string {
  const path = url.split("#")[0].split("?")[0];
  const name = path.slice(path.lastIndexOf("/") + 1);
  if (!name) return "";
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function ProjectCover({ project }: { project: ProjectView }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const hasCover = Boolean(project.coverImage) && !failed;

  return (
    <div className="relative h-36 md:h-44 overflow-hidden bg-gradient-to-br from-sky-500 via-indigo-500 to-fuchsia-600">
      {hasCover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.coverImage}
          alt={`${project.name} 封面`}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setFailed(true);
          }}
        />
      )}

      {(!hasCover || !loaded) && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
            <Sparkles className="h-8 w-8 md:h-10 md:w-10 text-white/80" />
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />

      <span
        className={`absolute left-4 top-4 z-10 rounded-full border px-3 py-1 text-[10px] font-bold tracking-wider backdrop-blur-md md:text-xs ${
          STATUS_STYLES[project.status] ||
          "border-sky-300/40 bg-sky-500/20 text-sky-50"
        }`}
      >
        {project.statusLabel}
      </span>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getProjects()
      .then((data) => {
        if (cancelled) return;
        setProjects(
          [...data]
            .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
            .map(mapProject)
        );
        setLoadError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setProjects([]);
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setLoadError(false);
    setReloadKey((key) => key + 1);
  };

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return projects;

    return projects.filter((project) =>
      [
        project.name,
        project.description,
        project.statusLabel,
        ...project.techStack,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [projects, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12 relative z-10">
      {/* 页头 */}
      <div className="mb-5 md:mb-10 text-center md:text-left">
        <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-4 justify-center md:justify-start">
          <FolderGit2 className="w-5 h-5 md:w-7 md:h-7 text-sky-500" />
          <h1 className="text-xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            项目
          </h1>
        </div>
        <p className="text-slate-600 dark:text-slate-300 font-medium text-xs md:text-sm">
          从零到一，用代码构建的每一份作品
        </p>
      </div>

      {/* 搜索框 */}
      <div className="mb-5 md:mb-10 flex justify-center w-full">
        <div className="relative w-full max-w-lg">
          <input
            type="text"
            placeholder="搜索项目名称、描述或技术栈..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/40 dark:bg-slate-800/50 backdrop-blur-md border border-white/40 dark:border-white/10 rounded-full px-4 py-2 md:px-6 md:py-3 pl-10 md:pl-12 text-slate-900 dark:text-white font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all placeholder-slate-500 dark:placeholder-slate-400 text-xs md:text-sm"
          />
          <svg
            className="w-4 h-4 md:w-5 md:h-5 absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* 项目网格 */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
        <AnimatePresence>
          {!loading &&
            !loadError &&
            filtered.map((project) => {
              const live = project.links.live;
              const downloadable = live ? isDownloadLink(live) : false;

              return (
                <motion.div
                  layout
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="h-full"
                >
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl md:rounded-3xl bg-white/40 dark:bg-slate-800/50 backdrop-blur-md border border-white/40 dark:border-white/10 shadow-xl transition-all duration-700 hover:scale-[1.01] hover:border-sky-400/30 group relative">
                    <ProjectCover
                      key={project.coverImage || "placeholder"}
                      project={project}
                    />

                    <div className="relative flex flex-1 flex-col p-4 md:p-6">
                      <div className="absolute -top-10 -right-10 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-colors duration-700 pointer-events-none" />

                      <div className="relative z-10 mb-3 flex items-start justify-between gap-3 md:mb-4">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white md:text-2xl">
                          {project.name}
                        </h2>

                        <div className="flex flex-shrink-0 items-center gap-2 md:gap-2.5">
                          {project.links.github && (
                            <a
                              href={project.links.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-500 transition-colors duration-300 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                              title="GitHub"
                              aria-label={`${project.name} GitHub`}
                            >
                              <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                              </svg>
                            </a>
                          )}
                          {project.links.gitee && (
                            <a
                              href={project.links.gitee}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-500 transition-colors duration-300 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                              title="Gitee"
                              aria-label={`${project.name} Gitee`}
                            >
                              <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482c0-.326.266-.592.592-.592h6.81c.328 0 .593.266.593.592v3.408a4.74 4.74 0 0 1-4.741 4.74H7.11A4.74 4.74 0 0 1 2.37 14.81V9.186a4.74 4.74 0 0 1 4.74-4.741h10.963v.888z" />
                              </svg>
                            </a>
                          )}
                        </div>
                      </div>

                      <p className="relative z-10 mb-4 min-h-[48px] text-xs font-medium leading-relaxed text-slate-700 line-clamp-3 dark:text-slate-200 md:mb-6 md:min-h-[60px] md:text-sm">
                        {project.description}
                      </p>

                      <div className="relative z-10 mt-auto flex flex-col gap-3">
                        {project.techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 md:gap-2">
                            {project.techStack.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 md:px-3 md:py-1 md:text-[10px]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {live && (
                          <div className="flex justify-end">
                            <a
                              href={live}
                              target={downloadable ? undefined : "_blank"}
                              rel={
                                downloadable
                                  ? undefined
                                  : "noopener noreferrer"
                              }
                              download={
                                downloadable ? getDownloadName(live) : undefined
                              }
                              className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-sky-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/50 hover:bg-sky-500/20 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200 md:text-xs"
                              title={downloadable ? "下载项目" : "在线预览"}
                            >
                              {downloadable ? (
                                <Download className="h-3.5 w-3.5 md:h-4 md:w-4" />
                              ) : (
                                <ExternalLink className="h-3.5 w-3.5 md:h-4 md:w-4" />
                              )}
                              {downloadable ? "下载项目" : "在线预览"}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                </motion.div>
              );
            })}
        </AnimatePresence>

        {loading && (
          <div className="col-span-full flex items-center justify-center py-12 md:py-20">
            <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
          </div>
        )}

        {!loading && loadError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full flex flex-col items-center justify-center py-12 text-center md:py-20"
          >
            <AlertCircle className="mb-4 h-12 w-12 text-red-400/70" />
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 md:text-sm">
              项目加载失败，请确认后端服务已启动。
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/50 hover:bg-sky-500/20 dark:text-sky-300 md:text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              重新加载
            </button>
          </motion.div>
        )}

        {!loading && !loadError && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-12 text-center text-xs font-medium text-slate-600 dark:text-slate-300 md:py-20 md:text-sm"
          >
            {searchQuery.trim()
              ? `没有找到匹配 [${searchQuery}] 的项目...`
              : "暂无项目，请先在后台添加项目。"}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
