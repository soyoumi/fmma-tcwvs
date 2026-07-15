# 欢迎使用你的秒哒应用代码包
秒哒应用链接
    URL:https://www.miaoda.cn/projects/app-cwy077bbhipt

## 介绍

FMMA-TCWVS（粉丝回忆档 - tim团队荒野生存综艺）

本程序是粉丝制作，专为 tim 团队生存挑战综艺制作的回忆档，图片剧情式，可通用后续所有 N 次生存挑战综艺节目内容，你只需要会视频截图、懂 js 知识（只需要几节基础课，懂变量使用、函数使用、判断逻辑即可。），只要会这些任何人都能整理出来节目内容。

### 目前回忆档已完成的节目数据

- 第一次 至 第三次荒岛生存挑战
- 雪地生存挑战

## 目录结构

```txt
├── README.md # 说明文档
├── index.html # 入口文件
├── package.json # 可以使用的package
├── postcss.config.js # postcss 配置
├── public # 静态资源目录
│   ├── favicon.png # 图标
│   ├── Game-Project # 剧情数据目录
│   │   ├── config.json # 剧情配置（剧情数据名称及id）
│   │   └── Survival-Island-2 # 对应剧情数据id
│   │       ├── img/ # 图片文件
│   │       └── script/ # 脚本文件
│   └── images # 图片资源
├── src # 源码目录
│   ├── index.css # 全局样式
│   ├── main.tsx # 项目入口文件
├── tsconfig.app.json  # ts 前端配置文件
├── tsconfig.json # ts 配置文件
├── tsconfig.node.json # ts node端配置文件
└── vite.config.ts # vite 配置文件
```

## 剧情数据说明

剧情数据位于 `/public/Game-Project/` 目录下，参考 `config.json` 文件写法，配置主要为剧情数据名称以及 id。

每个剧情数据对应一个以 id 命名的文件夹，例如 `Survival-Island-2`，其下包含：
- `img/` — 图片文件（剧情截图）
- `script/` — 脚本文件（剧情对话与场景逻辑）

要添加新的节目内容，只需：
1. 在 `config.json` 中新增一条配置（名称 + id）
2. 在 `/public/Game-Project/` 下新建以该 id 命名的文件夹
3. 在文件夹内放入 `img/`（截图）与 `script/Main-Script.js`（脚本）

## 部署说明

### 环境要求

- Node.js 18+
- pnpm（推荐）或 npm

### 安装与运行

```bash
# 安装依赖
pnpm install

# 本地开发
pnpm dev

# 构建生产版本
pnpm build

# 预览构建产物
pnpm preview
```

### 部署到静态服务器

构建后 `dist/` 目录为纯静态文件，可部署到任意静态托管服务：

- **Nginx / Apache**：将 `dist/` 内容上传到网站根目录
- **Vercel / Netlify / Cloudflare Pages**：连接仓库，构建命令 `pnpm build`，输出目录 `dist`
- **GitHub Pages**：将 `dist/` 推送到 `gh-pages` 分支

## 打包安卓 APK

目前这个网站是网站程序，可以打包成安卓 APK。推荐使用以下方案将 Web 应用打包为安卓安装包：

### 方案一：Capacitor（推荐）

```bash
# 安装 Capacitor
pnpm add @capacitor/core @capacitor/cli @capacitor/android
npx cap init FMMA-TCWVS com.soyoumi.fmma --web-dir=dist

# 构建前端
pnpm build

# 添加安卓平台
npx cap add android

# 同步资源
npx cap sync

# 用 Android Studio 打开并打包
npx cap open android
# 在 Android Studio 中 Build -> Generate Signed APK
```

### 方案二：PWA + TWA（Trusted Web Activity）

1. 将网站部署上线并配置 HTTPS
2. 添加 PWA manifest 与 Service Worker
3. 使用 Bubblewrap 或 Android Studio 的 TWA 模板打包

> ⚠️ 打包 APK 需要本地安装 Android Studio / JDK 环境，在线环境无法直接生成 APK 文件。
