# json-server 数据服务

## 启动

​```
npm run server
​```

默认端口 3001，只绑定 127.0.0.1。

带路由重写（直接访问 /api/* 也能通）：

​```
npm run server:routes
​```

## 为什么必须带 --host 127.0.0.1

json-server 默认监听 IPv6 的 ::1，浏览器和 vite 代理访问 127.0.0.1:3001 会被拒绝连接。启动参数里已经写死，勿删。

## 为什么不默认开 --watch

--watch 模式下每次写库都会重载 db 文件，重载瞬间连接被重置（ECONNRESET），报名这种「写记录 + 回写人数」的连续两跳很容易撞上。需要边改数据边看效果时用：

​```
npm run server:watch
​```

## 数据被改乱了怎么恢复

​```
copy /Y db.json.bak db.json
​```

改数据前请先备份，db.json.bak 已在 .gitignore 中忽略。

## 已知限制

无鉴权、无事务、密码明文存储。真实项目须换成带鉴权的后端，前端只需改 request.js 的 baseURL。
