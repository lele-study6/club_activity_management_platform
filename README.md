# 社团活动管理平台（campus-club-platform）

Vue 3 + Vite + Element Plus + Pinia + Vue Router 的 PC 端小组作业。本仓库当前实现 **页面开发 A** 负责的部分：注册、登录、找回密码、多角色路由守卫、主界面 Dashboard、个人中心（嵌套路由）。

## 技术栈

- Vue 3（`<script setup>`）
- Vue Router 4（嵌套路由 + 前置守卫）
- Pinia（登录态，localStorage 持久化）
- Element Plus（PC 端 UI）
- Vite 5 + Sass

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 打包
npm run preview  # 预览产物
```

## 演示账号（密码符合新密码规则）

| 角色       | 账号    | 密码          |
| ---------- | ------- | ------------- |
| 学生       | student | Student@123   |
| 社团管理员 | club    | Club@12345    |
| 系统管理员 | admin   | Admin@1234    |

也可在注册页自助注册，先选择身份（学生 / 社团管理员 / 系统管理员）：学生与社团管理员填**学号**，系统管理员填**工号**，均为 6-12 位纯数字；账号与密码保存在浏览器本地（localStorage）。登录时需先选择身份，身份与账号角色不一致将拒绝登录。个人中心可注销账号，注销后该标识可重新注册。

> 说明：纯前端本地存储仅在**同一台电脑、同一个浏览器**内保留；关闭重开、刷新后账号仍在。换电脑 / 换浏览器 / 清除浏览器缓存后无法保留，跨设备共享账号需要后端数据库（接口组接入后实现）。找回密码的验证码为前端 mock 演示（页面直接回显，5 分钟有效），正式环境由短信后端下发。

## 注册校验规则

- 姓名：2-20 位中文或字母
- 账号：4-16 位字母 / 数字 / 下划线
- 密码：8-20 位，**必须同时包含大写字母、小写字母、数字、特殊字符**，**不能含空格和下划线**
- 学院：下拉选择（24 个学院）
- 手机号：11 位大陆手机号
- 邮箱：选填，填写需符合邮箱格式

## 路由概览

| 路径              | 页面          | 负责人 |
| ----------------- | ------------- | ------ |
| /login            | 登录页        | A      |
| /register         | 注册页        | A      |
| /forgot           | 找回密码页    | A      |
| /dashboard        | 主界面概览    | A      |
| /center/profile   | 个人资料      | A      |
| /center/enrolls   | 我的报名      | A      |
| /center/clubs     | 我的社团      | A      |
| /center/favorites | 我的收藏      | A      |
| /center/points    | 我的积分      | A      |
| /activities 等    | 活动模块      | B（占位） |

## 目录结构

见 `docs/分工与进度.md`。组长锁定文件：`src/main.js`、`src/App.vue`、`src/router/index.js`、`src/stores/index.js`、`src/utils/`。
