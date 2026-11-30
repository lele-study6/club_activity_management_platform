# api 层说明

- `request.js`：axios 实例封装（baseURL、token 拦截、统一错误提示）。
- `modules/`：按业务域拆分接口模块，页面只调用 `@/api` 导出的方法。
- 当前 `auth.js` 为本地 mock 实现，接口组就绪后替换为 `request` 真实请求，页面与 store 无需改动。
