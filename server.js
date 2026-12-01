/**
 * 生产服务：一个端口同时托管前端 dist 与 json-server 接口。
 * - 静态页面：/
 * - 数据接口：/api/*  →  db.json
 * 部署平台会通过 PORT 环境变量注入端口，必须监听它并绑定 0.0.0.0。
 */
import jsonServer from 'json-server'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 3001

const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))
const middlewares = jsonServer.defaults({
  static: path.join(__dirname, 'dist'),
  noCache: true,
})

server.use(middlewares)
// 前端请求 /api/xxx，去掉 /api 前缀后交给 json-server
server.use('/api', router)

server.listen(PORT, '0.0.0.0', () => {
  console.log(`社团活动管理平台已启动：http://localhost:${PORT}`)
})
