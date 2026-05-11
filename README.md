# 动画状态机调试器

一个基于 React 19 + TypeScript + Vite 开发的按钮动画状态机调试器，用于可视化配置和调试按钮组件在不同交互状态下的动画效果。

---

## 📋 目录

- [快速开始](#快速开始)
- [运行命令](#运行命令)
- [有限状态机说明](#有限状态机说明)
- [导出格式](#导出格式)
- [项目结构](#项目结构)
- [技术栈](#技术栈)

---

## 🚀 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

> 开发服务器默认运行在 http://localhost:5173/

---

## 🛠️ 运行命令

| 命令 | 说明 |
|------|------|
| `npm install` | 安装项目依赖 |
| `npm run dev` | 启动开发服务器 (热更新) |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npx tsc --noEmit` | TypeScript 类型检查 |

---

## 🤖 有限状态机说明

### 状态定义

| 状态 | 中文名称 | 描述 |
|------|----------|------|
| `idle` | 空闲 | 按钮默认状态，等待用户交互 |
| `hover` | 悬停 | 鼠标悬停在按钮上 |
| `pressed` | 按下 | 鼠标按下按钮 |
| `disabled` | 禁用 | 按钮被禁用，无法交互 |
| `loading` | 加载中 | 按钮正在执行异步操作 |

### 事件定义

| 事件 | 描述 | 触发场景 |
|------|------|----------|
| `hover` | 鼠标悬停按钮 | 鼠标进入按钮区域 |
| `leave` | 鼠标离开按钮 | 鼠标离开按钮区域 |
| `press` | 鼠标按下按钮 | mousedown 事件 |
| `release` | 鼠标释放按钮 | mouseup 事件 |
| `disable` | 禁用按钮 | 外部操作禁用按钮 |
| `enable` | 启用按钮 | 外部操作启用按钮 |
| `load` | 开始加载 | 触发异步操作 |
| `loadComplete` | 加载完成 | 异步操作完成 |

### 状态流转图

```
                    ┌─────────────┐
                    │   disabled  │
                    │  (禁用状态) │
                    └──────┬──────┘
                           │ enable
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      普通状态流转                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   ┌────────┐       hover        ┌────────┐                    │
│   │  idle  │ ────────────────► │  hover │                    │
│   │ (空闲) │ ◄──────────────── │ (悬停) │                    │
│   └────┬───┘      leave        └────┬───┘                    │
│        │                              │                          │
│        │              press           │ press                   │
│        │                              ▼                          │
│        │                       ┌────────┐                       │
│        │                       │pressed │                       │
│        │                       │ (按下) │                       │
│        │                       └────┬───┘                       │
│        │                            │                             │
│        │ release                    │ release                   │
│        ▼                            ▼                             │
│   ┌───────────────────────────────────────────────────────────┐ │
│   │                    loading (加载中)                        │ │
│   │  可以从 idle/hover/pressed 进入，加载完成后返回 idle       │ │
│   └───────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 状态流转规则表

| 当前状态 | 事件 | 目标状态 | 说明 |
|----------|------|----------|------|
| idle | hover | hover | 鼠标悬停 |
| idle | leave | idle | 离开 (保持当前) |
| idle | press | pressed | 按下按钮 |
| idle | release | idle | 释放 (保持当前) |
| idle | disable | disabled | 禁用按钮 |
| idle | enable | idle | 启用 (保持当前) |
| idle | load | loading | 开始加载 |
| idle | loadComplete | idle | 加载完成 (保持当前) |
| hover | hover | hover | 悬停中 (保持当前) |
| hover | leave | idle | 离开按钮 |
| hover | press | pressed | 按下按钮 |
| hover | release | hover | 释放 (保持当前) |
| hover | disable | disabled | 禁用按钮 |
| hover | enable | hover | 启用 (保持当前) |
| hover | load | loading | 开始加载 |
| hover | loadComplete | hover | 加载完成 (保持当前) |
| pressed | hover | pressed | 悬停中 (保持当前) |
| pressed | leave | idle | 离开按钮 |
| pressed | press | pressed | 按下中 (保持当前) |
| pressed | release | hover | 释放按钮 |
| pressed | disable | disabled | 禁用按钮 |
| pressed | enable | pressed | 启用 (保持当前) |
| pressed | load | loading | 开始加载 |
| pressed | loadComplete | pressed | 加载完成 (保持当前) |
| disabled | * | disabled | 所有事件都保持禁用状态，除非 enable |
| disabled | enable | idle | 启用按钮，返回 idle |
| loading | hover | loading | 保持加载状态 |
| loading | leave | loading | 保持加载状态 |
| loading | press | loading | 保持加载状态 |
| loading | release | loading | 保持加载状态 |
| loading | disable | disabled | 可以被禁用 |
| loading | enable | loading | 保持加载状态 |
| loading | load | loading | 保持加载状态 |
| loading | loadComplete | idle | 加载完成，返回 idle |

### 状态机核心代码位置

状态机逻辑完全独立于 UI 组件，位于：

```
src/utils/stateMachine.ts
```

**设计原则：**
- 纯函数式设计，无副作用
- 状态流转逻辑与动画配置完全分离
- 易于测试和扩展

---

## 📤 导出格式

### CSS 变量导出

**导出方式：** 点击页面右上角 "导出 CSS 变量" 按钮

**文件名：** `button-styles.css`

**完整格式示例：**

```css
/**
 * 按钮动画状态机 - CSS 变量配置
 * 生成时间: 2026-04-28T12:00:00.000Z
 */

:root {

  /* idle 状态 */
  --btn-idle-bg: #3b82f6;
  --btn-idle-text: #ffffff;
  --btn-idle-border: #3b82f6;
  --btn-idle-shadow: none;
  --btn-idle-scale: 1;
  --btn-idle-text-content: 'Click Me';
  --btn-idle-loading: 0;

  /* hover 状态 */
  --btn-hover-bg: #2563eb;
  --btn-hover-text: #ffffff;
  --btn-hover-border: #2563eb;
  --btn-hover-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --btn-hover-scale: 1.05;
  --btn-hover-text-content: 'Hovering';
  --btn-hover-loading: 0;

  /* pressed 状态 */
  --btn-pressed-bg: #1d4ed8;
  --btn-pressed-text: #ffffff;
  --btn-pressed-border: #1d4ed8;
  --btn-pressed-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.06);
  --btn-pressed-scale: 0.95;
  --btn-pressed-text-content: 'Pressed';
  --btn-pressed-loading: 0;

  /* disabled 状态 */
  --btn-disabled-bg: #d1d5db;
  --btn-disabled-text: #6b7280;
  --btn-disabled-border: #d1d5db;
  --btn-disabled-shadow: none;
  --btn-disabled-scale: 1;
  --btn-disabled-text-content: 'Disabled';
  --btn-disabled-loading: 0;

  /* loading 状态 */
  --btn-loading-bg: #3b82f6;
  --btn-loading-text: #ffffff;
  --btn-loading-border: #3b82f6;
  --btn-loading-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --btn-loading-scale: 1;
  --btn-loading-text-content: 'Loading...';
  --btn-loading-loading: 1;

  /* 转场配置 */
  --btn-transition-idle-to-hover-duration: 200ms;
  --btn-transition-idle-to-hover-easing: ease-out;
  --btn-transition-idle-to-pressed-duration: 200ms;
  --btn-transition-idle-to-pressed-easing: ease-out;
  --btn-transition-idle-to-disabled-duration: 200ms;
  --btn-transition-idle-to-disabled-easing: ease-out;
  --btn-transition-idle-to-loading-duration: 200ms;
  --btn-transition-idle-to-loading-easing: ease-out;
  --btn-transition-hover-to-idle-duration: 200ms;
  --btn-transition-hover-to-idle-easing: ease-out;
  --btn-transition-hover-to-pressed-duration: 200ms;
  --btn-transition-hover-to-pressed-easing: ease-out;
  --btn-transition-hover-to-disabled-duration: 200ms;
  --btn-transition-hover-to-disabled-easing: ease-out;
  --btn-transition-hover-to-loading-duration: 200ms;
  --btn-transition-hover-to-loading-easing: ease-out;
  --btn-transition-pressed-to-idle-duration: 200ms;
  --btn-transition-pressed-to-idle-easing: ease-out;
  --btn-transition-pressed-to-hover-duration: 200ms;
  --btn-transition-pressed-to-hover-easing: ease-out;
  --btn-transition-pressed-to-disabled-duration: 200ms;
  --btn-transition-pressed-to-disabled-easing: ease-out;
  --btn-transition-pressed-to-loading-duration: 200ms;
  --btn-transition-pressed-to-loading-easing: ease-out;
  --btn-transition-disabled-to-idle-duration: 200ms;
  --btn-transition-disabled-to-idle-easing: ease-out;
  --btn-transition-loading-to-idle-duration: 200ms;
  --btn-transition-loading-to-idle-easing: ease-out;
}

/* 使用示例 */
.button {
  background-color: var(--btn-idle-bg);
  color: var(--btn-idle-text);
  border-color: var(--btn-idle-border);
  box-shadow: var(--btn-idle-shadow);
  transform: scale(var(--btn-idle-scale));
  transition: all var(--btn-transition-idle-to-hover-duration) var(--btn-transition-idle-to-hover-easing);
}

.button:hover {
  background-color: var(--btn-hover-bg);
  color: var(--btn-hover-text);
  border-color: var(--btn-hover-border);
  box-shadow: var(--btn-hover-shadow);
  transform: scale(var(--btn-hover-scale));
}
```

#### CSS 变量命名规范

| 变量模式 | 示例 | 说明 |
|----------|------|------|
| `--btn-{state}-bg` | `--btn-idle-bg` | 背景颜色 |
| `--btn-{state}-text` | `--btn-hover-text` | 文字颜色 |
| `--btn-{state}-border` | `--btn-pressed-border` | 边框颜色 |
| `--btn-{state}-shadow` | `--btn-hover-shadow` | 阴影效果 |
| `--btn-{state}-scale` | `--btn-pressed-scale` | 缩放比例 |
| `--btn-{state}-text-content` | `--btn-idle-text-content` | 按钮文字 |
| `--btn-{state}-loading` | `--btn-loading-loading` | 是否显示加载图标 (1=显示, 0=隐藏) |
| `--btn-transition-{from}-to-{to}-duration` | `--btn-transition-idle-to-hover-duration` | 转场时长 (ms) |
| `--btn-transition-{from}-to-{to}-easing` | `--btn-transition-idle-to-hover-easing` | 转场缓动类型 |

---

### JSON 配置导出

**导出方式：** 点击页面右上角 "导出 JSON 配置" 按钮

**文件名：** `button-config.json`

**完整格式示例：**

```json
{
  "version": "1.0.0",
  "exportedAt": "2026-04-28T12:00:00.000Z",
  "stateConfigs": {
    "idle": {
      "backgroundColor": "#3b82f6",
      "textColor": "#ffffff",
      "borderColor": "#3b82f6",
      "shadow": "none",
      "scale": 1,
      "text": "Click Me",
      "showLoadingIcon": false
    },
    "hover": {
      "backgroundColor": "#2563eb",
      "textColor": "#ffffff",
      "borderColor": "#2563eb",
      "shadow": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      "scale": 1.05,
      "text": "Hovering",
      "showLoadingIcon": false
    },
    "pressed": {
      "backgroundColor": "#1d4ed8",
      "textColor": "#ffffff",
      "borderColor": "#1d4ed8",
      "shadow": "0 2px 4px -1px rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.06)",
      "scale": 0.95,
      "text": "Pressed",
      "showLoadingIcon": false
    },
    "disabled": {
      "backgroundColor": "#d1d5db",
      "textColor": "#6b7280",
      "borderColor": "#d1d5db",
      "shadow": "none",
      "scale": 1,
      "text": "Disabled",
      "showLoadingIcon": false
    },
    "loading": {
      "backgroundColor": "#3b82f6",
      "textColor": "#ffffff",
      "borderColor": "#3b82f6",
      "shadow": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      "scale": 1,
      "text": "Loading...",
      "showLoadingIcon": true
    }
  },
  "transitionConfigs": {
    "idle→hover": {
      "duration": 200,
      "easing": "ease-out"
    },
    "idle→pressed": {
      "duration": 200,
      "easing": "ease-out"
    },
    "idle→disabled": {
      "duration": 200,
      "easing": "ease-out"
    },
    "idle→loading": {
      "duration": 200,
      "easing": "ease-out"
    },
    "hover→idle": {
      "duration": 200,
      "easing": "ease-out"
    },
    "hover→pressed": {
      "duration": 200,
      "easing": "ease-out"
    },
    "hover→disabled": {
      "duration": 200,
      "easing": "ease-out"
    },
    "hover→loading": {
      "duration": 200,
      "easing": "ease-out"
    },
    "pressed→idle": {
      "duration": 200,
      "easing": "ease-out"
    },
    "pressed→hover": {
      "duration": 200,
      "easing": "ease-out"
    },
    "pressed→disabled": {
      "duration": 200,
      "easing": "ease-out"
    },
    "pressed→loading": {
      "duration": 200,
      "easing": "ease-out"
    },
    "disabled→idle": {
      "duration": 200,
      "easing": "ease-out"
    },
    "disabled→hover": {
      "duration": 200,
      "easing": "ease-out"
    },
    "disabled→pressed": {
      "duration": 200,
      "easing": "ease-out"
    },
    "disabled→loading": {
      "duration": 200,
      "easing": "ease-out"
    },
    "loading→idle": {
      "duration": 200,
      "easing": "ease-out"
    },
    "loading→hover": {
      "duration": 200,
      "easing": "ease-out"
    },
    "loading→pressed": {
      "duration": 200,
      "easing": "ease-out"
    },
    "loading→disabled": {
      "duration": 200,
      "easing": "ease-out"
    }
  }
}
```

#### JSON 配置字段说明

**根级别字段：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `version` | string | 配置文件版本号，用于未来兼容性 |
| `exportedAt` | string | 导出时间戳 (ISO 8601 格式) |
| `stateConfigs` | object | 各状态的视觉配置对象 |
| `transitionConfigs` | object | 各转场的动画配置对象 |

**stateConfigs 字段 (每个状态的配置)：**

| 字段 | 类型 | 示例值 | 说明 |
|------|------|--------|------|
| `backgroundColor` | string | `"#3b82f6"` | 背景颜色 (十六进制格式) |
| `textColor` | string | `"#ffffff"` | 文字颜色 (十六进制格式) |
| `borderColor` | string | `"#3b82f6"` | 边框颜色 (十六进制格式) |
| `shadow` | string | `"none"` 或 CSS box-shadow 值 | 阴影效果 |
| `scale` | number | `1` 或 `1.05` 或 `0.95` | 缩放比例 (推荐范围 0.5 ~ 1.5) |
| `text` | string | `"Click Me"` | 按钮显示文字 |
| `showLoadingIcon` | boolean | `true` 或 `false` | 是否显示加载旋转图标 |

**transitionConfigs 字段 (每个转场的配置)：**

| 字段 | 类型 | 示例值 | 说明 |
|------|------|--------|------|
| `duration` | number | `200` | 转场时长 (毫秒) |
| `easing` | string | `"ease-out"` | 缓动类型 (见下表) |
| `customEasing` | string | `"cubic-bezier(0.4, 0, 0.2, 1)"` | 自定义贝塞尔曲线 (仅当 easing 为 "cubic-bezier" 时有效) |

**缓动类型选项：**

| 值 | CSS 对应值 | 视觉效果 | 适用场景 |
|----|------------|----------|----------|
| `linear` | `linear` | 匀速运动 | 机械感动画 |
| `ease` | `ease` | 先快后慢 (默认) | 通用动画 |
| `ease-in` | `ease-in` | 开始慢，逐渐加速 | 离开屏幕的动画 |
| `ease-out` | `ease-out` | 开始快，逐渐减速 | **推荐用于交互反馈** |
| `ease-in-out` | `ease-in-out` | 中间快，两头慢 | 淡入淡出动画 |
| `cubic-bezier` | 自定义 | 完全自定义 | 特殊动效需求 |

---

## 📁 项目结构

```
vite-react-app/
├── src/
│   ├── components/                     # UI 组件层
│   │   ├── ButtonPreview.tsx           # 按钮预览组件
│   │   ├── ButtonPreview.css           # 预览组件样式
│   │   ├── ConfigPanel.tsx             # 配置面板组件
│   │   ├── ConfigPanel.css             # 配置面板样式
│   │   ├── InteractionPanel.tsx        # 交互模拟区组件
│   │   ├── InteractionPanel.css        # 交互区样式
│   │   ├── StateList.tsx               # 状态列表组件
│   │   ├── StateList.css               # 状态列表样式
│   │   ├── TransitionLog.tsx           # 状态流转日志组件
│   │   └── TransitionLog.css           # 日志组件样式
│   ├── types/
│   │   └── index.ts                    # TypeScript 类型定义
│   ├── utils/
│   │   ├── defaults.ts                 # 默认配置常量
│   │   ├── export.ts                   # 导出功能 (CSS/JSON)
│   │   └── stateMachine.ts             # 有限状态机核心逻辑
│   ├── App.tsx                         # 主应用组件 (状态管理)
│   ├── App.css                         # 主应用样式
│   ├── index.css                       # 全局样式
│   └── main.tsx                        # 应用入口
├── index.html                          # HTML 模板
├── package.json                        # 项目配置和依赖
├── tsconfig.json                       # TypeScript 配置
├── tsconfig.node.json                  # Vite 专用 TypeScript 配置
├── vite.config.ts                      # Vite 构建配置
├── README.md                           # 本文档
└── .gitignore                          # Git 忽略文件
```

---

## 🔧 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 (使用 Hooks) |
| TypeScript | 5.x | 类型安全和代码提示 |
| Vite | 5.x | 开发服务器和构建工具 |
| CSS3 | Native | 样式和 CSS transition 动画 |

---

## ✨ 核心特性

### 1. 有限状态机设计

- **纯函数式状态机**: 状态流转逻辑完全独立于 UI
- **无布尔值地狱**: 避免使用 `isHovering`、`isPressed`、`isLoading` 等互相覆盖的布尔值
- **关注点分离**: 状态流转逻辑与动画配置完全分离

### 2. 实时预览

- 画布中实时显示按钮在当前状态下的效果
- 状态切换时按配置执行过渡动画
- 显示当前状态的转场时长和缓动类型

### 3. 灵活配置

- **状态配置**: 每个状态可独立配置颜色、阴影、缩放、文字、加载图标
- **转场配置**: 每对状态之间可独立配置转场时长和缓动类型
- **实时生效**: 修改配置后立即在预览中看到效果

### 4. 交互模拟

- 提供 8 个交互按钮：悬停、离开、按下、释放、禁用、启用、加载、加载完成
- 根据当前状态智能禁用无效操作
- 状态切换时记录流转日志

### 5. 状态流转日志

- 显示最近 10 次状态流转记录
- 包含时间戳、状态路径、转场时长、缓动类型
- 最新记录高亮显示

### 6. 配置验证

- 自动检查每个状态的配置完整性
- 缺失必要配置时在状态列表中高亮提示
- 显示具体的错误信息

### 7. 导出功能

- **导出 CSS 变量**: 生成可直接在项目中使用的 CSS 变量文件
- **导出 JSON 配置**: 生成完整的配置数据，可用于序列化和持久化
- 包含使用示例代码

---

## 📝 使用指南

### 基本操作流程

1. **启动应用**: 运行 `npm run dev` 打开浏览器
2. **查看当前状态**: 左侧状态列表中绿色标记为当前状态
3. **选择要配置的状态**: 点击左侧状态列表中的任意状态
4. **配置状态属性**: 在右侧"状态配置"标签页中修改颜色、缩放、文字等
5. **配置转场动画**: 在右侧"转场配置"标签页中选择"从状态"和"到状态"，修改时长和缓动
6. **测试交互**: 在中间"交互模拟区"点击按钮触发状态切换
7. **查看日志**: 在"状态流转日志"中查看历史记录
8. **导出配置**: 点击右上角导出按钮下载配置文件

### 配置验证说明

状态配置需要满足以下条件才被认为是有效的：

- ✅ 背景颜色已设置
- ✅ 文字颜色已设置
- ✅ 按钮文字非空
- ✅ 缩放值有效 (> 0)

如果某个状态缺少必要配置，左侧状态列表中会显示黄色警告标识和具体错误信息。

---

## 🎯 设计亮点

### 1. 状态机架构

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   UI 组件层     │     │  状态管理层     │     │  状态机核心层   │
│  (React 组件)   │────▶│  (App.tsx)     │────▶│(stateMachine.ts)│
└─────────────────┘     └─────────────────┘     └─────────────────┘
         ▲                        │                        │
         │                        ▼                        │
         │              ┌─────────────────┐                │
         │              │  配置数据层     │◀───────────────┘
         │              │ (State Configs) │
         │              └─────────────────┘
         │                        │
         └────────────────────────┘
                  数据驱动渲染
```

### 2. 动画配置与状态流转分离

- **状态机只负责**：根据当前状态和事件，决定下一个状态
- **配置层负责**：每个状态的视觉属性、每个转场的动画参数
- **UI 层负责**：应用配置的样式和执行 CSS transition 动画

这种分离使得：
- 状态机逻辑可以独立测试
- 可以轻松替换动画实现方式 (如改用 Framer Motion)
- 配置数据可以序列化存储和恢复

---

## 📄 许可证

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 📧 联系

如有问题，请查看代码注释或提交 Issue。
