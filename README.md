<div align="center">

# Eustoma's Blog (全栈个人博客系统)

**探索代码、AI 与游戏开发的无限边界**

基于 Next.js + FastAPI 构建的全栈个人博客。采用深空暗黑毛玻璃设计风格，具备文章管理、相册展示、全站搜索、网易云音乐接入及自托管 MinIO 对象存储等完整功能。

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql)
![MinIO](https://img.shields.io/badge/MinIO-S3_C1F2A1?logo=minio)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

---

## 👨‍💻开发者说明 (About Me)

本项目基于开源模板 Kirameku 二次开发，我在此基础之上完成了深度的本地化部署、架构重构与界面视觉定制。

###  核心技术亮点与实战复盘

在部署与二次开发过程中，我解决了以下核心工程问题：

1. **底层构建死循环排错**：成功定位并解决因 Visual Studio 索引文件与 Webpack 文件监听（Watch Options）机制冲突导致的 HMR（热更新）无限死循环，将页面渲染恢复至零卡顿。
2. **前端状态管理优化**：重构前端状态管理逻辑，引入请求序号（Race Condition 竞态保护）机制，解决了因异步请求乱序导致的数据覆盖与页面高频重绘问题。
3. **存储架构迁移**：将原后端对阿里云 OSS 的依赖，平滑迁移至自托管的 MinIO 对象存储。利用 `boto3` 库实现 S3 协议接入，并自动初始化 Bucket 与公共读权限配置。
4. **UI/UX 深度定制**：基于 Tailwind CSS 与 Framer Motion 深度定制专属深空暗黑主题，重写头像层叠逻辑与卡片玻璃质感；手写 Canvas 实现鼠标拖尾与点击粒子动效。

*(注：相关排错实战复盘文章已发布在博客中)*

## 📸 项目预览

<!-- <div align="center">
  <img src="https://github.com/eustoma233/My-Blog-System/blob/main/docs/images/fb15844569ffe5a72de0450b10ca284e.png" width="90%" alt="博客首页预览" />
</div> -->

---

## 🛠️ 快速开始

### 1. 后端
```bash
cd Kirameku-backend
python -m venv venv
source venv/bin/activate          # Windows 使用 venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # 配置你的数据库与 MinIO 参数
psql -U postgres -d kirameku -f init_db.sql

# 打包管理后台
cd admin && pnpm install && pnpm build && cd ..

# 启动后端
uvicorn app.main:app --host 0.0.0.0 --port 8000

API 文档：http://localhost:8000/docs
管理后台：http://localhost:8000/admin

### 2. 前端
bash
cd Kirameku
pnpm install
pnpm dev                          # 开发模式 → http://localhost:3000

# 生产部署
pnpm build && pnpm start
### 3. 环境变量配置
Kirameku-backend/.env：

env
# 数据库
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/kirameku

# JWT 密钥
SECRET_KEY=your-secret-key

# 本地 MinIO 对象存储
MINIO_ENDPOINT=http://localhost:9000
MINIO_ACCESS_KEY=admin
MINIO_SECRET_KEY=admin123
MINIO_BUCKET=blog-images
📂 主要功能模块
模块	路径	描述
首页	/	文章预览、说说、照片墙、个性化特效展示
文章	/posts	分类筛选、Markdown 渲染、代码高亮
项目展示	/projects	个人项目（如井字棋小游戏）与 Github 链接
音乐	/music	网易云歌单接入与播放器
关于	/about	个人简介、技术栈与联系方式
