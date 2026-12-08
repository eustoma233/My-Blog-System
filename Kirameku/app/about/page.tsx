import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeHighlight from "rehype-highlight";
import rehypeStringify from "rehype-stringify";
import "highlight.js/styles/atom-one-dark.css";
import { siteConfig } from "@/siteConfig";
import FadeIn from "@/components/ui/FadeIn";

export default async function AboutPage() {
  const fullPath = path.join(process.cwd(), "app", "about", "about.md");
  let contentHtml = "博主很懒，还没有写自我介绍哦...";
  let coverImage = "/images/background.jpg";

  try {
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    if (data.cover) coverImage = data.cover;

    const processedContent = await unified()
      .use(remarkParse)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeHighlight)
      .use(rehypeStringify, { allowDangerousHtml: true })
      .process(content);

    contentHtml = processedContent.toString();
  } catch (e) {
    console.error("读取 about.md 失败", e);
  }

  return (
    <FadeIn className="w-full max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-10 relative z-10">
      <div className="bg-black/40 backdrop-blur-xl rounded-3xl shadow-[0_0_45px_-18px_rgba(168,85,247,0.6)] border border-purple-500/20 overflow-hidden">

        {/* 封面大图 */}
        <div className="w-full h-36 md:h-64 relative bg-[#1b0f2b] overflow-hidden group">
          <img
            src={coverImage}
            alt="About Hero"
            className="w-full h-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0410] via-[#1b0f2b]/30 to-transparent" />
        </div>

        <div className="px-4 md:px-16 pb-8 md:pb-16 relative">
          {/* 头像 */}
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-purple-500/40 shadow-[0_0_35px_-10px_rgba(168,85,247,0.7)] overflow-hidden -mt-12 md:-mt-16 relative z-20 bg-black">
            <img
              src={siteConfig.avatarUrl}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>

          {/* 标题区 */}
          <div className="mt-4 md:mt-6 mb-5 md:mb-8 border-b border-purple-500/20 pb-5 md:pb-8">
            <h1 className="text-2xl md:text-5xl font-black text-white tracking-tight mb-2 md:mb-3">
              关于我
            </h1>
            <p className="text-sm md:text-lg text-fuchsia-300 font-bold tracking-widest uppercase">
              Hello World, I&apos;m {siteConfig.authorName}
            </p>
          </div>

          {/* Markdown 正文 */}
          <div className="relative">
            <style>{`
              .prose pre {
                background-color: #282c34 !important;
                color: #abb2bf !important;
                padding: 1.25rem !important;
                border-radius: 0.75rem !important;
                overflow-x: auto !important;
                box-shadow: inset 0 0 10px rgba(0,0,0,0.3) !important;
                margin-top: 1.5rem !important;
                margin-bottom: 1.5rem !important;
              }
              .prose pre code {
                background-color: transparent !important;
                padding: 0 !important;
                color: inherit !important;
                font-size: 0.9em !important;
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
              }
              .prose code::before, .prose code::after { content: none !important; }
              .prose p code, .prose li code {
                background-color: rgba(168, 85, 247, 0.15) !important;
                color: #e9d5ff !important;
                padding: 0.2rem 0.4rem !important;
                border-radius: 0.375rem !important;
                font-weight: 600 !important;
              }
              .prose h2 {
                font-size: 1.75rem !important;
                font-weight: 800 !important;
                margin-bottom: 1rem !important;
                margin-top: 2.5rem !important;
                color: inherit !important;
              }
              .prose h3 {
                font-size: 1.25rem !important;
                font-weight: 700 !important;
                margin-bottom: 0.75rem !important;
                color: inherit !important;
              }
              .prose p {
                font-size: 1.05rem !important;
                line-height: 1.85 !important;
                color: inherit !important;
              }
              .prose ul {
                list-style-type: disc !important;
                padding-left: 1.5rem !important;
              }
              .prose blockquote {
                border-left: 4px solid #a855f7 !important;
                padding-left: 1rem !important;
                margin: 1.5rem 0 !important;
                color: #c4b5fd !important;
                font-style: italic !important;
              }
              .prose img {
                display: block !important;
                margin: 2rem auto !important;
                border-radius: 1.5rem !important;
                box-shadow: 0 20px 50px rgba(0,0,0,0.15) !important;
                max-width: 100% !important;
                height: auto !important;
              }
              .prose a {
                color: #d8b4fe !important;
                text-decoration: underline !important;
                text-underline-offset: 3px !important;
              }
              .prose strong {
                color: inherit !important;
                font-weight: 700 !important;
              }
            `}</style>

            <div
              className="prose prose-sm md:prose-lg prose-invert max-w-none text-purple-50/90 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
