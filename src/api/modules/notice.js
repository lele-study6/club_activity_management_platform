/**
 * 公告接口（mock）：社团管理员 / 系统管理员可编辑发布，所有登录用户可查看。
 * 接入真实后端后，只需把这里的函数替换为 request 调用。
 */
import { readNotices, addNotice, editNotice, removeNotice } from '@/mock/demoData'

const delay = (data, ms = 200) => new Promise((resolve) => setTimeout(() => resolve(data), ms))
const rejectWith = (message, ms = 200) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))

function check(payload) {
  if (!(payload.title || '').trim()) return '请输入公告标题'
  if (!(payload.content || '').trim()) return '请输入公告内容'
  return ''
}

export const noticeApi = {
  list() {
    return delay(readNotices())
  },
  create(payload) {
    const message = check(payload)
    if (message) return rejectWith(message)
    return delay(addNotice(payload))
  },
  update(id, payload) {
    const message = check(payload)
    if (message) return rejectWith(message)
    try {
      return delay(editNotice(id, {
        title: payload.title.trim(),
        content: payload.content.trim(),
      }))
    } catch (err) {
      return rejectWith(err.message)
    }
  },
  remove(id) {
    try {
      return delay(removeNotice(id))
    } catch (err) {
      return rejectWith(err.message)
    }
  },
}
