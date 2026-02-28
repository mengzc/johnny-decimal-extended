# Johnny·Decimal Index Manager Extended Edition

## 项目简介 | Project Introduction

Johnny·Decimal Index Manager 是一个基于 [johnnydecimal-index-generator](https://github.com/ekafyi/johnnydecimal-index-generator) 改进而来的数字索引管理系统。该系统扩展了原始项目的功能，支持从 100-999 的大范围编号，而不是传统的 10-99 小范围。

Johnny·Decimal Index Manager is a digital index management system based on the johnnydecimal-index-generator, with extended functionality supporting a larger numbering range from 100-999 instead of the traditional 10-99.

### 核心特性 | Core Features

- **扩展编号范围 | Extended Numbering Range**: 支持 100-999 大范围编号系统
- **手动输入 | Manual Input**: 支持手动输入分类和子分类内容
- **本地存储 | Local Storage**: 浏览器本地存储，数据持久化
- **拖拽排序 | Drag and Drop**: 拖拽重新排序，编号自动更新
- **三列布局 | Three-Column Layout**: 响应式三列网格布局
- **动态区域大小 | Dynamic Area Size**: 根据起始编号自动检测区域大小，支持手动设置

## 功能特性 | Features

### 1. 编号系统 | Numbering System

- **起始编号设置 | Starting Number Setting**: 可设置起始编号（0-900）
- **自动区域大小 | Auto Area Size**:
  - 2位数起始（如 10-99）：默认每个区域占 10 个编号
  - 3位数起始（如 100-999）：默认每个区域占 100 个编号
- **手动区域大小 | Manual Area Size**: 支持手动设置每个区域占用的编号数量（1-100）

### 2. 数据管理 | Data Management

- **三层结构 | Three-Tier Structure**: 区域（Area）→ 分类（Category）→ 项目（Item）
- **完整 CRUD 操作 | Full CRUD Operations**: 添加、编辑、删除所有层级内容
- **自动编号 | Auto Numbering**: 编号根据位置自动计算和更新

### 3. 输出格式 | Output Formats

- **Markdown**: 适合文档和笔记
- **Plain Text**: 纯文本格式
- **CSV**: 适合电子表格导入

### 4. 数据持久化 | Data Persistence

- **自动保存 | Auto-Save**: 所有更改自动保存到浏览器本地存储
- **数据导出 | Data Export**: 支持复制和下载为文件

## 使用方法 | How to Use

### 基本操作 | Basic Operations

1. **设置起始编号 | Set Starting Number**: 在侧边栏设置起始编号
2. **设置区域大小 | Set Area Size**: 根据需要调整每个区域的编号数量
3. **添加区域 | Add Areas**: 点击 "Add Area" 按钮添加新区域
4. **添加分类 | Add Categories**: 在每个区域下添加分类
5. **添加项目 | Add Items**: 在每个分类下添加具体项目
6. **拖拽排序 | Drag to Reorder**: 拖拽区域、分类或项目来重新排序
7. **导出数据 | Export Data**: 选择输出格式并复制或下载

### 编号规则 | Numbering Rules

```
区域编号示例 (Area Size = 100):
100-199: System
200-299: Work
300-399: Personal

分类编号示例 (Category Numbers):
101: Meta
102: Archive

项目编号示例 (Item Numbers):
101.01: 第一个项目
101.02: 第二个项目
```

## 技术栈 | Tech Stack

- **前端框架 | Frontend Framework**: React 18
- **语言 | Language**: TypeScript
- **构建工具 | Build Tool**: Vite
- **拖拽库 | Drag & Drop**: @dnd-kit
- **图标 | Icons**: Lucide React
- **样式 | Styling**: CSS

## 开发指南 | Development Guide

### 安装依赖 | Install Dependencies

```bash
pnpm install
```

### 开发模式 | Development Mode

```bash
pnpm dev
```

### 构建生产版本 | Build for Production

```bash
pnpm build
```

### 预览生产版本 | Preview Production Build

```bash
pnpm preview
```

## 项目结构 | Project Structure

```
johnny-decimal-extended/
├── src/
│   ├── App.tsx          # 主应用程序组件
│   ├── App.css          # 样式文件
│   ├── main.tsx         # 入口文件
│   └── vite-env.d.ts    # TypeScript 环境声明
├── public/              # 静态资源
├── index.html           # HTML 模板
├── package.json         # 项目配置
├── tsconfig.json        # TypeScript 配置
└── vite.config.ts       # Vite 配置
```

## 浏览器支持 | Browser Support

- Chrome (最新版本 | latest)
- Firefox (最新版本 | latest)
- Safari (最新版本 | latest)
- Edge (最新版本 | latest)

## 相关链接 | Related Links

- [Johnny·Decimal 官方网站 | Official Website](https://johnnydecimal.com/)
- [原始项目 | Original Project](https://github.com/ekafyi/johnnydecimal-index-generator)

## 许可证 | License

MIT License

---

## 更新日志 | Changelog

### v1.0.0

- 初始版本发布
- 支持 100-999 编号范围
- 实现拖拽排序功能
- 实现本地存储持久化
- 实现三列响应式布局
- 实现动态区域大小设置
