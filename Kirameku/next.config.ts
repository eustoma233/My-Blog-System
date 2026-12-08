import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  experimental: {
    optimizePackageImports: [
      "framer-motion",
      "lucide-react",
      "@dnd-kit/core",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
    ],
  },

  webpack: (config, { dev }) => {
    if (dev) {
      const watchOptions = config.watchOptions ?? {};

      config.watchOptions = {
        ...watchOptions,
        // Keep Next's default ignores (node_modules / .git / .next) and also
        // ignore editor index folders. Visual Studio rewrites .vs files
        // constantly, which otherwise triggers an endless Fast Refresh loop.
        ignored:
          /(^|[\\/])(?:\.(?:git|next|vs|idea|vscode)|node_modules)(?:[\\/]|$)|\.log$|tsconfig\.tsbuildinfo$/,
      };
    }
    return config;
  },

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
      },
      {
        source: "/uploads/:path*",
        destination: "http://localhost:8000/uploads/:path*",
      },
      {
        source: "/reader3/:path*",
        destination: `${process.env.NOVEL_API_URL || "http://localhost:8085"}/reader3/:path*`,
      },
    ];
  },

  images: {
    formats: ["image/avif", "image/webp"],
    // 允许 Next 图片优化器读取本机 MinIO；remotePatterns 仍只放行 blog-images
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "https", hostname: "static.hiromu.top" },
      { protocol: "https", hostname: "hiromu520.oss-cn-beijing.aliyuncs.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "http", hostname: "wfqqreader-1252317822.image.myqcloud.com" },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
        pathname: "/blog-images/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9000",
        pathname: "/blog-images/**",
      },
    ],
  },
};

export default nextConfig;
