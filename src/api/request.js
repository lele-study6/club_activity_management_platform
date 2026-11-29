import axios from 'axios'
import { startLoading, endLoading } from './loading.js'
import { toast } from './notify.js'

const ENV = import.meta.env || {}
const BASE_URL = ENV.VITE_API_BASE || (typeof process !== 'undefined' && process.env.VITE_API_BASE) || '/api'
const TIMEOUT = Number(ENV.VITE_API_TIMEOUT || (typeof process !== 'undefined' && process.env.VITE_API_TIMEOUT) || 10000)
const TOKEN_KEY = 'g6_token'

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY) || ''
    } catch {
      return ''
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, String(token))
    } catch {}
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {}
  },
}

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
  headers: { 'Content-Type': 'application/json' },
})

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

function resolveMessage(error) {
  if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
    return `请求超时（${TIMEOUT / 1000} 秒），请确认 json-server 是否已启动`
  }

  if (!error.response) {
    return '网络异常：接口服务未启动（npm run server）或 /api 代理配置有误'
  }

  const { status, data } = error.response
  const serverMsg = (data && typeof data === 'object' && (data.message || data.error)) || ''

  const map = {
    400: '请求参数有误，请检查表单内容',
    401: '登录状态已失效，请重新登录',
    403: '没有操作权限',
    404: '接口或数据不存在',
    405: '请求方法不被允许',
    409: '数据冲突，请刷新后重试',
    500: '服务内部错误，请查看后台控制台',
    502: '代理网关错误，请检查 vite proxy 配置',
    504: '网关超时，请检查后端服务',
  }

  const base = map[status] || `接口异常（HTTP ${status}）`
  return serverMsg ? `${base}：${serverMsg}` : base
}

function normalizeError(error) {
  if (error instanceof ApiError) return error
  return new ApiError(resolveMessage(error), {
    status: error?.response?.status ?? 0,
    url: error?.config?.url ?? '',
    raw: error,
  })
}

service.interceptors.response.use(
  (response) => {
    if (response.config.__loadingStarted) endLoading()
    if (response.config.returnFull) return response

    const body = response.data
    if (body && typeof body === 'object' && !Array.isArray(body) && 'code' in body) {
      if (body.code !== 0 && body.code !== 200) {
        const err = new ApiError(body.message || '业务处理失败', {
          status: 200,
          code: body.code,
          url: response.config.url,
        })
        if (response.config.silent !== true) toast.error(err.message)
        return Promise.reject(err)
      }
      return body.data
    }
    return body
  },
  (error) => {
    const config = error.config || {}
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
    if (config.silent !== true) {
      toast.error(err.message)
      if (err.status === 401) tokenStore.clear()
    }
    return Promise.reject(err)
  }
)

export function fail(message, extra = {}) {
  const err = new ApiError(message, extra)
  if (extra.silent !== true) toast.error(message)
  return Promise.reject(err)
}

export function getPage(url, params = {}) {
  return service.get(url, { params, returnFull: true }).then((res) => {
    const list = Array.isArray(res.data) ? res.data : []
    const total = Number(res.headers['x-total-count'] ?? list.length)
    return {
      list,
      total,
      page: Number(params._page) || 1,
      pageSize: Number(params._limit) || list.length,
    }
  })
}

export function nowText() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export default service
//