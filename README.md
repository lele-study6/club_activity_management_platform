# 社团活动管理平台

面向高校社团活动管理的 Web 应用，提供 **PC 端 + 移动端** 双端体验。学生可以浏览、报名活动，社团管理员可以发布活动、管理报名，系统管理员负责活动审核与用户管理。项目按老师题册 G6 功能清单与 T1～T7 技术硬指标实现。

## 技术栈

| 分层 | 技术 |
| --- | --- |
| 框架 | Vue 3（选项式 + 组合式 API） |
| 构建 | Vite |
| 路由 | Vue Router（hash 模式，刷新不 404） |
| 状态管理 | Pinia（双仓库：`user` + `app`，配合 `pinia-plugin-persistedstate` 持久化） |
| PC UI | Element Plus |
| 移动端 UI | Vant 4 |
| HTTP | axios（本地 mock adapter + 可选 json-server） |
| 数据服务 | json-server（可选，3001 端口） |

## 快速开始

```bash
npm install

npm run dev       # 启动前端，默认走本地 mock，无需后端，访问 http://localhost:5173
npm run server    # 可选：启动 json-server（3001 端口），配置 VITE_API_BASE 后切换到真实接口
```

路由使用 hash 模式，地址形如 `http://localhost:5173/#/login`、`http://localhost:5173/#/m/activities`。

## 演示账号

数据来源于 `src/mock/demoData.js`，三种身份各一个内置账号：

| 身份 | 账号 | 密码 | 姓名 |
| --- | --- | --- | --- |
| 学生 | `student` | `Student@123` | 林小棠 |
| 社团管理员 | `club` | `Club@12345` | 陈一舟 |
| 系统管理员 | `admin` | `Admin@1234` | 王老师 |

> 登录态保留在当前会话（sessionStorage）：关闭标签页后需重新登录。

## 功能模块

- **账号**：登录、注册、找回密码
- **首页概览**：按角色展示不同数据看板与推荐活动
- **活动**：列表（关键词 / 状态 / 学院筛选）、详情、发布、审核、报名与报名名单
- **个人中心**：我的资料、我的报名、我的社团、我的收藏、我的积分
- **公告中心**：管理员发布 / 编辑，所有登录用户可查看
- **用户管理**：系统管理员全局管理用户
- **移动端**：登录、活动列表、学生活动入口、活动详情、个人中心

## 目录结构

```text
├── db.json                  # json-server 数据源
├── server/routes.json       # json-server 路由映射
├── src/
│   ├── api/                 # axios 统一封装、loading、轻提示
│   ├── assets/              # 静态资源
│   ├── components/          # 公共组件（活动卡片等）
│   ├── composables/         # 组合式函数
│   ├── layouts/             # PC / 移动端布局
│   ├── mock/                # 本地 mock 适配器与演示数据
│   ├── router/              # 路由聚合入口、守卫、模块化路由
│   │   └── modules/         # auth / center / mobile 路由模块
│   ├── stores/              # Pinia 仓库：user（登录态）、app（业务状态）
│   ├── styles/              # 全局变量与组件库覆写
│   ├── utils/               # 常量与工具函数
│   └── views/               # 页面（pc/ 与 mobile/ 子目录区分两端）
├── vite.config.js
└── README.md
```

## 团队分工

| 成员（GitHub） | 负责模块 |
| --- | --- |
| `lele-study6` | 项目框架搭建、分组协调与合并 |
| `ranxi` | 页面开发 A：登录注册、首页概览、个人中心 |
| `jing` | 接口与数据：axios 封装、mock / db.json、状态词表 |
| `zhaohan` | 页面开发 B：活动列表 / 详情 / 发布 / 审核 / 报名 |
| `wangting` | 移动端与 UI：移动端页面、Vant 组件、样式统一 |
| `yin-619` | 状态与部署：Pinia 双仓库与持久化、hash 路由、项目文档 |

## 部署说明

本项目支持「本地开发双终端」与「生产单端口部署」两种模式。

### 本地开发

两个终端分别运行：

```bash
npm run server   # json-server，3001 端口，提供 /api 数据
npm run dev      # Vite 前端，5173 端口
```

`.env.development` 指向 `http://localhost:3001`，本地开发保持原样。

### 生产部署

```bash
npm install
npm run build    # 生成 dist
npm start        # node server.js，单端口同时提供前端与 /api
```

`server.js` 在同一个 Node 进程中托管 `dist` 静态文件与 `/api/*` 接口，监听 `PORT` 环境变量（未配置时默认 3001）并绑定 `0.0.0.0`。`.env.production` 中 `VITE_API_BASE` 留空，前端用相对路径请求同源接口，线上和本地都能跑。

部署平台配置：Build command 为 `npm install && npm run build`，Start command 为 `npm start`，端口由平台通过 `PORT` 注入。

### 演示账号

沿用 `src/mock/demoData.js`，在 PC 登录页选择身份登录（学生 `student` / 社团管理员 `club` / 系统管理员 `admin`）。

### 在线链接

https://club-activity-platform-17920.app.workbuddy.host/?sharecode=WLLQNKZUIF
