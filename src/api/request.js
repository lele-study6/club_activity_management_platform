/**
 * axios 统一封装（接口与数据核心文件）
 * -----------------------------------------------------------
 * 提供三样东西：
 *   1. service           —— 已配置好的 axios 实例（baseURL / 超时 / 请求头）
 *   2. getPage()         —— 分页 GET，自动读 json-server 的 X-Total-Count
 *   3. fail() / ApiError —— 业务校验失败统一出口（同时弹 toast + reject）
 *
 * 约定（写进 docs/接口契约.md，页面组按这个写）：
 *   - 请求成功：拦截器已经把 response.data 拆出来了，调用方直接拿到数据本身
 *   - 请求失败 / 业务失败：一律 Promise.reject(ApiError)，页面用 try/catch 或 .catch 兜住
 *   - 调用方不需要自己写 ElMessage.error()，错误文案由拦截器统一弹
 *
 * 特殊参数（config 上可选）：
 *   - showLoading: false  → 该请求不显示全局 loading（轮询、静默刷新用）
 *   - silent: true        → 出错时只 reject、不弹 toast（页面要自己处理文案时用）
 *   - returnFull: true    → 返回完整 axios response（要读 headers 时用，getPage 内部就是这么做的）
 */
import axios from 'axios'
import { startLoading, endLoading } from './loading.js'
import { toast } from './notify.js'

// 浏览器里读 vite 注入的 import.meta.env；在 node 里跑自检脚本时回退到 process.env
const ENV = import.meta.env || {}
const BASE_URL = ENV.VITE_API_BASE || (typeof process !== 'undefined' && process.env.VITE_API_BASE) || '/api'
const TIMEOUT = Number(ENV.VITE_API_TIMEOUT || (typeof process !== 'undefined' && process.env.VITE_API_TIMEOUT) || 10000)
const TOKEN_KEY = 'g6_token'

/** token 存取（状态与部署组如果统一用 Pinia persist，可把这里换成读 store） */
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY) || ''
    } catch (e) {
      return ''
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, String(token))
    } catch (e) {
      /* 隐私模式忽略 */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch (e) {
      /* ignore */
    }
  }
}

/** 统一错误对象：页面可以拿到 status / code / raw 做二次判断 */
export class ApiError extends Error {
  constructor(message, extra = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = extra.status ?? 0
    this.code = extra.code ?? ''
    this.url = extra.url ?? ''
    this.raw = extra.raw ?? null
  }
}

const service = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: { 'Content-Type': 'application/json' }
})

/* ------------------------------------------------------------------ */
/* 请求拦截器：带 token、开 loading                                      */
/* ------------------------------------------------------------------ */
service.interceptors.request.use(
  (config) => {
    const token = tokenStore.get()
    if (token) config.headers.Authorization = `Bearer ${token}`

    if (config.showLoading !== false && !config.__loadingStarted) {
      config.__loadingStarted = true
      startLoading()
    }
    return config
  },
  (error) => Promise.reject(new ApiError('请求发送失败，请检查网络', { raw: error }))
)

/* ------------------------------------------------------------------ */
/* 响应拦截器：关 loading、拆 data、统一 catch                            */
/* ------------------------------------------------------------------ */
function resolveMessage(error) {
  if (error.__message) return error.__message

  // 超时
  if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
    return `请求超时（${TIMEOUT / 1000} 秒），请确认 json-server 是否已启动`
  }
  // 压根没拿到响应：服务没起 / 代理没配 / 断网
  if (!error.response) {
    return '网络异常：接口服务未启动（npm run server）或 /api 代理配置有误'
  }

  const { status, data } = error.response
  const serverMsg =
    (data && typeof data === 'object' && (data.message || data.error)) || ''

  const map = {
    400: '请求参数有误，请检查表单内容',
    401: '登录状态已失效，请重新登录',
    403: '没有操作权限',
    404: '接口或数据不存在',
    405: '请求方法不被允许（注意 json-server 的 PUT / PATCH 区别）',
    409: '数据冲突，请刷新后重试',
    500: 'json-server 内部错误，请查看后台控制台',
    502: '代理网关错误，请检查 vite proxy / nginx 配置',
    504: '网关超时，请检查后端服务'
  }

  const base = map[status] || `接口异常（HTTP ${status}）`
  return serverMsg ? `${base}：${serverMsg}` : base
}

function normalizeError(error) {
  if (error instanceof ApiError) return error
  const status = error?.response?.status ?? 0
  return new ApiError(resolveMessage(error), {
    status,
    url: error?.config?.url ?? '',
    raw: error
  })
}

function shouldToast(config) {
  return !(config && config.silent === true)
}

service.interceptors.response.use(
  (response) => {
    if (response.config.__loadingStarted) endLoading()
    if (response.config.returnFull) return response

    const body = response.data
    // 兼容将来换成真后端时 { code, message, data } 的包裹风格
    if (body && typeof body === 'object' && !Array.isArray(body) && 'code' in body) {
      if (body.code !== 0 && body.code !== 200) {
        const err = new ApiError(body.message || '业务处理失败', {
          status: 200,
          code: body.code,
          url: response.config.url
        })
        if (shouldToast(response.config)) toast.error(err.message)
        return Promise.reject(err)
      }
      return body.data
    }
    return body
  },
  (error) => {
    const config = error.config || {}

    /*
     * json-server 在 --watch 模式下每次写库都会重载 db 文件，重载瞬间连接会被重置（ECONNRESET）。
     * 「写报名 → 回写人数」这种连续两跳很容易正好撞上，所以对幂等方法自动重试一次。
     * POST 故意不重试：万一是重发创建请求，会产生重复数据。
     */
    const method = (config.method || '').toLowerCase()
    const canRetry =
      error.code === 'ECONNRESET' &&
      ['get', 'patch', 'delete'].includes(method) &&
      !config.__retried

    if (canRetry) {
      config.__retried = true
      return new Promise((resolve) => setTimeout(resolve, 300)).then(() => service(config))
    }

    if (config.__loadingStarted) endLoading()
    const err = normalizeError(error)
    if (shouldToast(config)) {
      toast.error(err.message)
      // 401 统一清理登录态，避免拿废 token 反复撞墙
      if (err.status === 401) tokenStore.clear()
    }
    return Promise.reject(err)
  }
)

/* ------------------------------------------------------------------ */
/* 业务失败统一出口：不会再走响应拦截器，所以在这里补 toast                */
/* ------------------------------------------------------------------ */
export function fail(message, extra = {}) {
  const err = new ApiError(message, extra)
  if (extra.silent !== true) toast.error(message)
  return Promise.reject(err)
}

/** 分页 GET：自动带 _page / _limit，并读 X-Total-Count 得到 total */
export function getPage(url, params = {}) {
  return service
    .get(url, { params, returnFull: true })
    .then((res) => {
      const list = Array.isArray(res.data) ? res.data : []
      const total = Number(res.headers['x-total-count'] ?? list.length)
      return { list, total, page: Number(params._page) || 1, pageSize: Number(params._limit) || list.length }
    })
}

/** 时间戳格式化：只用于写入 enrolls.time，展示格式化交给 utils/format.js */
export function nowText() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export default service
