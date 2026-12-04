# Antigravity 官方内置技能功能全景手册与版本升级演进记录

> **文档定位**：本手册系统梳理 Google Antigravity 原生内置技能（Built-in Skills，位于 `~/.gemini/antigravity/builtin/skills`）的功能定义、调用机制、应用场景与一键触发提示词；同时作为**版本升级演进账本**，严格记录每次客户端版本升级时内置技能的新增与演进情况。
> **关联交互手册**：项目根目录已同步收录可视化交互版：[`antigravity_features_guide.html`](file:///d:/AI/Antigravity/Antigravity%E6%B1%89%E5%8C%96/antigravity_features_guide.html)

---

## 一、 历次版本升级与内置技能演进总览表 (Version Evolution Ledger)

每次客户端核心本体升级时，系统会自动比对 `~/.gemini/antigravity/builtin/skills` 目录的时间戳与新增定义，并在此登记归档：

| 客户端版本 | 升级发布时间 | 内置技能变更类型 | 技能名称 | 核心能力演进与新增价值 |
| :--- | :---: | :---: | :--- | :--- |
| **v2.38.0**<br>*(当前最新)* | **2026/12/04** | **技能升级** | `automation`、`mcp-app-development`、`swarm_monitor`、`swarm_narrator`<br>*(无新增内置技能)* | 核心演进：支持定时自动化在**同一对话中持续运行**（`--reuse-conversation`）、屏幕共享隐去姓名/邮箱开关、个人版消息框上下文与配额指示器、内置浏览器标签默认静音与分站 Cookie 管理/Chrome 导入、大文件自动降级为路径引用、Windows Computer Use 底层架构落地；同步升级 4 个内置技能：`automation` 新增 `--reuse-conversation` 同会话续跑及权限试跑机制，`mcp-app-development` 完善 `aux_pane` 侧栏更新与限制说明，`swarm_monitor`/`swarm_narrator` 全面适配多频道隔离 (`Channels`) 与视觉进度轴 (`Progress reel`)。内置技能总数维持 16 项不变。 |
| **v2.37.0** | 2026/12/02 | **重要升级** | `generative_ui`<br>*(无新增内置技能)* | 核心演进：模型选择器套餐升级引导与 `View Usage` 20% 低额度预警、消息框拖入链接/侧边栏会话直接提及、企业禁用 Marketplace 提示、独立 `agy-mcp-app://` WebView 沙箱视图；内置技能 `generative_ui` 获得重要规范升级，明确 gstatic Tailwind 白名单、Canvas `themechange` 实时主题联动、`<= 450px` 内嵌微组件与独立侧窗格工件分界及移动端 ~360px 响应式约束。内置技能总数维持 16 项不变。 |
| **v2.36.0** | 2026/11/28 | **底层升级** | *(无新增内置技能)* | 核心演进：侧边栏最大化浮动输入框 (Floating Composer)、自动模式放宽项目外受版本控制代码编辑、语音通话上下文无损继承、新增 `~/.agents/skills` 技能目录发现机制、支持远程云自动化 Google 浏览器授权；`automation` 技能适配远程云端自动化。内置技能总数维持 16 项不变。 |
| **v2.35.2** | 2026/11/26 | **日常维护** | *(无新增内置技能)* | 核心交互修复：解除会话执行轮次中的模型选择器锁定限制，允许在多轮对话运行中随时切换模型以备下一条追问或 `/btw` 分支提问，并展示精确生效时机 Tooltip。内置技能总数维持 16 项不变。 |
| **v2.35.0 / v2.35.1** | 2026/11/25 | **全新新增** | **`conversations`** | **会话全生命周期管理 API 技能**。通过底层 Connect HTTP+JSON 协议，允许智能体或自动化脚本直接程序化创建新会话、列出历史、读取元数据与运行状态、重命名、归档 (Archive)、置顶固定 (Pin)、加星标 (Star)、打标签 (Tag)、分组与永久物理删除会话。 |
| **v2.35.0 / v2.35.1** | 2026/11/25 | **重要升级** | `swarm_pane` | 适配 v2.35.1 侧边栏自动展开机制与 Swarm UI 按需分页加载特性，支持带绝对路径的截图时间轴上报。 |
| **v2.35.0 / v2.35.1** | 2026/11/25 | **底层升级** | `agy-customizations` | 适配 Antigravity 2.0 桌面端多窗口、自定义窗口控件 (customWindowControls) 与加载优先级策略。 |
| **v2.35.0 / v2.35.1** | 2026/11/25 | **底层升级** | `ui-plugin-navigation` | 适配智能体回复中插件面板链接自动展开侧边栏视图机制。 |
| **v2.34.0** | 2026/11/21 | **全新新增** | **`mcp-app-development`** | **原生 MCP 富交互微应用开发**（遵循 SEP-1865 国际标准）。允许 MCP 工具执行结果以独立安全沙箱 iframe 渲染为 Web UI（行内卡片、辅助侧窗格或全屏侧边栏），支持双向 JSON-RPC 通信与上下文胶囊挂载。 |
| **v2.34.0** | 2026/11/21 | **全新新增** | **`swarm_pane`** | **原生蜂群看板概览与时间轴控制**。指导协调员（Coordinator）生成 `plan.json` 并统一上报 Worker 的视觉截图时间线，在官方大屏全景呈现多 Agent 协作进展。 |
| **v2.34.0** | 2026/11/21 | **架构升级** | `antigravity_guide` | 同步 v2.34.0 独立桌面端、Orchestrator (Neon) 与 Gemini 4 架构参数与快捷键。 |
| **v2.34.0** | 2026/11/21 | **架构升级** | `native_swarm` | 强化 Worker 任务分片逻辑，支持轻量派生与多视角并发。 |
| **v2.33.0** | 2026/11/14 | **全新新增** | **`generative_ui`** | **生成式内嵌交互 UI**。指导 AI 在对话内嵌或独立工件中输出图表、数据可视化、交互表单等富视觉 HTML 内容。 |
| **v2.33.0** | 2026/11/14 | **全新新增** | **`swarm_narrator`** | **蜂群进展叙述与动态看板汇报员**。多智能体并行时自动汇总全局进展并绘制状态时间轴。 |
| **v2.32.2** | 2026/11/11 | **全新新增** | **`swarm_monitor`** | **蜂群死锁巡检守护器**。定期轮询防挂起守护进程，当整个 Swarm 陷入停滞时主动唤醒关键成员脱困。 |
| **v2.32.0** | 2026/11/10 | **全新新增** | **`plugin`** | **插件生态管理向导**。用于插件的创建、配置、打包、启用与禁用，支持 namespaced 隔离。 |
| **v2.32.0** | 2026/11/10 | **全新新增** | **`migrate-agent-settings`** | **跨编码智能体配置迁移**。一键将 Claude Code、Codex、Cursor、Gemini CLI 等的 MCP、规则与技能无损迁入 Antigravity。 |
| **v2.30.0** (基座) | 2026/10/29 | **核心基座** | `automation` | 定时后台自动化与 Cron 循环工作流设计向导。 |
| **v2.30.0** (基座) | 2026/10/29 | **核心基座** | `run-workflow` | 基于 Python 动态脚本的多 Agent 复杂任务流水线编排引擎。 |
| **v2.30.0** (基座) | 2026/10/29 | **核心基座** | `permissioned-github` | 安全合规的 GitHub 交互与敏感凭据审查指南。 |
| **v2.30.0** (基座) | 2026/10/29 | **核心基座** | `migrate-workflows` | 旧版静态工作流自动升级迁移至现代技能体系。 |

---

## 二、 核心内置技能详尽使用指南

### 1. 会话与生命周期管理类

#### 📌 `conversations` (v2.35 最新)
* **技能名称**：`conversations`
* **功能描述**：通过本地 Connect HTTP+JSON 协议程序化管理本地 Antigravity 会话。支持创建新会话（带初始 prompt）、列出历史会话、读取元数据与运行状态、重命名、归档 (Archive)、置顶固定 (Pin)、加星标 (Star)、打标签 (Tag)、分组以及物理彻底删除会话。
* **环境变量**：`$ANTIGRAVITY_LS_ADDRESS`（监听地址）、`$ANTIGRAVITY_CSRF_TOKEN`（令牌）、`$ANTIGRAVITY_CONVERSATION_ID`（当前会话 ID）。
* **一键调用提示词**：
  > “请调用 `conversations` 技能，列出当前项目最近 5 个活跃会话的元数据，并将当前会话标题重命名为‘v2.35内置技能手册升级’，设置标签为 `['manual', 'v2.35']`。”

---

### 2. 微应用与界面渲染类

#### 📌 `mcp-app-development` (v2.38 规范完善)
* **技能名称**：`mcp-app-development`
* **功能描述**：用于开发遵循 SEP-1865 标准的 MCP Apps！使 MCP 工具不仅能返回纯文本或 JSON，更能提供单文件 HTML 资源（`ui://` 协议，MIME: `text/html;profile=mcp-app`，上限 10 MiB / 轨迹数据上限 1 MiB），在对话流内嵌卡片、辅助侧窗格（`aux_pane`，重复调用同一工具可实时刷新面板）或全屏侧边栏（`global`）中渲染为双向交互的桌面级 Web 应用，并支持 `com.google.antigravity/toggle-aux-pane` 文件视图联动扩展。
* **一键调用提示词**：
  > “请依据 `mcp-app-development` 技能规范，指导我编写一个支持在辅助侧边栏展示的数据库表结构可视化微应用，并给出 FastMCP 服务端与 React 前端 SDK 的完整对接代码。”

#### 📌 `generative_ui` (v2.37 规范升级)
* **技能名称**：`generative_ui`
* **功能描述**：在主对话气泡内（`<agent-embed>`，单控件、紧凑高度 `<= 450px`）或独立侧窗格工件（多 Tab 仪表盘/宽表格等，`> 450px`）中渲染丰富的交互式 HTML 小部件。内置官方 `gstatic` Tailwind CSS 白名单、语义主题变量（含 `--chart-1`~`--chart-6`）、Canvas `themechange` 实时明暗联动与 ~360px 移动端自适应约束。
* **一键调用提示词**：
  > “请参考 `generative_ui` 技能，在当前回复中内嵌渲染一个交互式的 SVG/HTML 架构拓扑图，直观展示前端、Language Server 与 MCP 服务的通信流。”

#### 📌 `ui-plugin-navigation`
* **技能名称**：`ui-plugin-navigation`
* **功能描述**：发现与当前任务相关的 UI 插件面板，并在对话中生成带 `sidecar://` 协议的一键触发胶囊按钮，方便用户快速在侧窗格中切换打开对应的扩展面板。

---

### 3. 多智能体协作与蜂群生态 (Swarm)

#### 📌 `swarm_pane` (v2.34/v2.35 重点)
* **技能名称**：`swarm_pane`
* **功能描述**：仅供蜂群协调员（Coordinator）调用的专属技能。指导协调员生成 `plan.json` 并为每个 Worker 统一上报带有绝对路径的截图时间轴，由 Antigravity 官方 Swarm UI 原生渲染全景大屏与视觉进度。
* **一键调用提示词**：
  > “请调用 `swarm_pane` 规范，为当前的重构任务生成蜂群方案，并在 Overview 面板中规划每个 Worker 的阶段截图时间轴。”

#### 📌 `native_swarm` (`swarm`)
* **技能名称**：`swarm` / `native_swarm`
* **功能描述**：用于管理在共享留言板上协同工作的智能体群。支持动态孵化 Worker、分发任务简报 (Brief)、切换模型、共享或隔离 Git 工作区副本。
* **触发方式**：直接在输入框输入 `/swarm` 或在提示词中显式调用。

#### 📌 `swarm_monitor` & `swarm_narrator` (v2.38 支持多频道与进度轴)
* **`swarm_monitor`**：后台巡检守护进程，全面支持多频道隔离（`Channels`），定时检测全员陷入等待僵局或未 `@` 接收者的频道消息，按规则定向呼叫关键成员脱困，并支持 3 次未响应退避及空闲休眠（`@monitor resume` 唤醒）。
* **`swarm_narrator`**：在多 Agent 协同期间只读监测全部频道与留言板，生成包含目标/线程分组、注意清单的 `view.json`，在涉及 UI 改动时自动维护视觉截图进度轴 (`Progress reel`，2~24 帧)，或按需构建受沙箱保护的自定义 `view.html`。

---

### 4. 系统自定义、插件与迁移体系

#### 📌 `agy-customizations`
* **技能名称**：`agy-customizations`
* **功能描述**：Antigravity 自定义系统的权威参考指南。全面解析技能（Skills）、规则（Rules）、插件（Plugins）、钩子（Hooks）与 MCP 服务的发现机制、文件存放目录与加载优先级。

#### 📌 `plugin`
* **技能名称**：`plugin`
* **功能描述**：将技能、智能体、规则与 MCP 服务整体打包为独立命名空间插件的管理向导。
* **触发方式**：输入 `/plugin` 或在提示词中请求创建插件。

#### 📌 `migrate-agent-settings`
* **技能名称**：`migrate-agent-settings`
* **功能描述**：平滑将来自 Claude Code、Codex、Cursor、Gemini CLI 等环境的配置迁移打包至 Antigravity 插件。

#### 📌 `antigravity_guide`
* **技能名称**：`antigravity_guide`
* **功能描述**：官方权威指南与站点地图，涵盖 CLI、IDE 扩展、Python SDK、快捷键与配置参数。

---

### 5. 任务自动化与复杂工作流编排

#### 📌 `automation` (v2.38 新增同会话持续运行)
* **技能名称**：`automation`
* **功能描述**：通过 5 轮交互引导设计定时后台自动化任务（`sidecar.json`）。支持“每次新建对话”或借助 `--reuse-conversation` 参数“**在同一未归档对话中持续运行**”（适用于每日对比、长期追踪场景）；并支持在创建后引导单次试跑，自动精确收集并收口 `agent_permissions` 最小权限集。
* **触发方式**：输入 `/automation` 或触发调度对话。

#### 📌 `run-workflow`
* **技能名称**：`run-workflow`
* **功能描述**：通过编写动态 Python 脚本，利用 `agent`、`parallel`、`pipeline` 和 `phase` 原语编排大规模多 Agent 工作流（如批量文件审查、分阶段构建测试）。

#### 📌 `permissioned-github`
* **技能名称**：`permissioned-github`
* **功能描述**：执行 GitHub 仓库操作、Issue/PR 流程时的权限控制与合规审计规范。

#### 📌 `migrate-workflows`
* **技能名称**：`migrate-workflows`
* **功能描述**：扫描全局与工作区遗留工作流，自动转换为符合现代标准的 `SKILL.md` 规范。

---

## 三、 持续升级维护规范

每当客户端本体升级时，执行以下自动化检查流程：
1. **扫描基座技能目录**：排查 `~/.gemini/antigravity/builtin/skills` 中新增的文件夹或更新的 `SKILL.md`；
2. **演进归档**：在本文档的“历次版本升级与内置技能演进总览表”中追加最新版本、时间与技能功能说明；
3. **手册同步**：同步更新 [`BUILTIN_SKILLS_MANUAL.md`](file:///d:/AI/Antigravity/Antigravity%E6%B1%89%E5%8C%96/BUILTIN_SKILLS_MANUAL.md) 详细章节与 [`antigravity_features_guide.html`](file:///d:/AI/Antigravity/Antigravity%E6%B1%89%E5%8C%96/antigravity_features_guide.html) 中的 `allData` 对应卡片。
