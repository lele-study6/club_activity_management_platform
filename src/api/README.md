# 接口层使用说明

## 只从这里 import

​```
import { login, getActivities, enrollActivity } from '@/api'
​```

不要 `import ... from '@/api/modules/activity.js'`，也不要自己 `new axios()`。`index.js` 是唯一出口，组长锁定。

## 方法清单

auth: login / logout / getCurrentUser / readTokenUserId
club: getClubs / getClub
activity: getActivities / getActivityDetail / createActivity / updateActivity / auditActivity / removeActivity
enroll: enrollActivity / cancelEnroll / getMyEnrolls / getEnrollList
工具: getPage / fail / tokenStore / ApiError
订阅: subscribeLoading / subscribeToast

## 拿到的数据长什么样

成功时直接是数据本身，没有 .data 包装。分页方法返回 { list, total, page, pageSize }。

活动对象已带 club（社团对象）和 enrolls（报名数组），所以：

- 已报人数 = activity.enrolls.length
- 剩余名额 = activity.capacity - activity.enrolls.length
- 我是否已报名 = activity.enrolls.some(e => e.userId === 当前用户.id)

不需要再发第二次请求。

## 错误处理

失败一律 reject 一个 ApiError，并已自动弹提示。页面 catch 里只做业务流程（恢复按钮、清表单），不要再弹第二次。

需要自己写提示文案时，请求加 silent: true。
不想显示全局 loading 时，加 showLoading: false。

## loading 与提示

​```
import { subscribeLoading, subscribeToast } from '@/api'
​```

各订阅一次即可，返回值是取消订阅函数。UI 组要换成 ElMessage 时，只改 notify.js 一个文件。
