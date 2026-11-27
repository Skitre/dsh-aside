# dsh-aside

DeepSeek Harness（DSH）的 **`/btw` 旁白 + 划词追问 / 引用** 交互式插件：在对话中划词选中任意段落或代码，即可一键把内容引用到隔离的 BTW 旁路追问，或直接引用回主对话框——**不打断正在运行的主 Agent、不污染主会话上下文**。

![dsh-aside 交互演示](docs/demo.gif)

## 核心特性

1. **极简划词双按钮胶囊（「追问」与「引用」）**
   - **`追问`（`⌘J` / `Ctrl+J`）**：将选中文本引用到当前会话唯一的 BTW 旁路对话（支持连续划多处片段按 `#1`、`#2`… 叠加到待发引用栏，单轮最多 8 处、自动去重，可单条移除或一键清空），并自动打开或定位到当前 BTW 窗口。
   - **`引用`**：将选中文本直接以 Markdown 引用块（`> ...`）填入主对话框草稿并聚焦输入框（不自动发送，也不打开 BTW）。
2. **单 BTW 对话 + 浮窗 / 右侧边栏严格互斥**
   - 每个主会话同时只存在**唯一一个 BTW 旁路对话**，且**浮窗与右侧边栏页签严格互斥**，屏幕上最多只会显示一个 BTW 窗口：
     - 浮窗点 **「钉到右侧边栏」** → 自动关闭浮窗，切换到唯一的原生右侧边栏 BTW 页签。
     - 右侧边栏点 **「浮窗打开」** → 自动关闭侧边栏页签，切回浮窗模式。
     - 停靠在右侧边栏时继续划词点 **「追问」** → 直接把引用加入侧边栏 BTW 对话中，不会额外弹出浮窗。
   - 顶栏自带 **「清空 / 新开 BTW」** 按钮，一键重置旁路对话。
3. **隔离旁路多轮追问 & 双向联动**
   - 支持流式输出思考过程（可折叠）+ 原生 Markdown / 代码块高亮、多轮追问、停止生成与错误重试，全程**不写入主 session log、不挂工具（纯只读）**。
   - 每条回答都提供 **「填入主输入框」**（不自动发送，可继续编辑）与 **「复制」** 按钮。
4. **完整 `/btw` 能力（Web + Desktop + CLI）**
   - Web / 桌面端：输入 `/btw`、按 `⌘J` / `Ctrl+J` 或点击会话顶栏的 `BTW` 按钮即可唤出或收起；通过 carrier-neutral 的 `/api/dsh-aside/stream` SSE 接口同时兼容 `dsh web` 与 `DeepSeek Harness.app`。
   - CLI / Headless：支持 `/btw <问题>` 命令直接执行无污染旁路问答。

## 安装

### 直接从 GitHub 安装

```bash
dsh plugin --profile web add github:Skitre/dsh-aside
```

### 本地开发安装

```bash
git clone https://github.com/Skitre/dsh-aside.git
cd dsh-aside
pnpm install
pnpm run check

# 链接到本地 web profile
dsh plugin --profile web add -w "$(pwd)"
```

## 可选配置（独立快模型）

默认自动复用当前会话正在使用的模型（零配置）。如需在 `cordis.patch.yml` 中为 `/btw` 单独指定模型或上下文长度：

```yaml
- id: dsh-aside
  config:
    provider: deepseek-official
    model: deepseek-chat
    maxContextChars: 32000
    maxOutputTokens: 2048
```

## 开发脚本

```bash
pnpm run typecheck   # 双端 TypeScript 严格类型检查
pnpm run build       # 构建 Host (ESM) 与 Client (Lazy-CJS) 产物
pnpm run test        # 运行 Vitest 单元与集成测试
pnpm run check       # 全量校验（typecheck + build + test）
```
