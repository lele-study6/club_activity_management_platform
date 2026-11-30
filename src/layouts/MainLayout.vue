<template>
  <el-container class="main-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">🎉</span>
        <span class="logo-text">社团活动平台</span>
      </div>

      <el-menu
        :default-active="route.path"
        class="side-menu"
        background-color="transparent"
        text-color="#c8d2e8"
        active-text-color="#ffffff"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>首页概览</span>
        </el-menu-item>

        <el-sub-menu index="center">
          <template #title>
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </template>
          <el-menu-item index="/center/profile">个人资料</el-menu-item>
          <el-menu-item index="/center/enrolls">我的报名</el-menu-item>
          <el-menu-item index="/center/clubs">我的社团</el-menu-item>
          <el-menu-item index="/center/favorites">我的收藏</el-menu-item>
          <el-menu-item index="/center/points">我的积分</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </aside>

    <el-container class="inner-container">
      <!-- 顶栏 -->
      <header class="topbar">
        <div class="topbar-left">
          <span class="page-title">{{ route.meta.title || '首页概览' }}</span>
        </div>
        <div class="topbar-right">
        <el-popover placement="bottom" :width="360" trigger="click" popper-class="notice-pop">
          <template #reference>
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="notice-badge">
              <el-icon :size="20" class="topbar-icon"><Bell /></el-icon>
            </el-badge>
          </template>
          <div class="notice-panel">
            <div class="panel-head">
              <span class="panel-title">通知消息</span>
              <span class="panel-count">未读 {{ unreadCount }} 条</span>
              <span class="panel-clear" @click="markAllRead">全部已读</span>
            </div>
            <ul class="notice-panel-list">
              <li
                v-for="n in notices"
                :key="n.id"
                class="panel-item"
                :class="{ read: isRead(n.id) }"
                @click="markRead(n.id)"
              >
                <span class="panel-dot"></span>
                <div class="panel-item-body">
                  <div class="panel-item-title">{{ n.title }}</div>
                  <div class="panel-item-date">📅 {{ n.date }}</div>
                </div>
              </li>
            </ul>
          </div>
        </el-popover>
          <el-dropdown @command="onCommand">
            <div class="user-chip">
              <span class="chip-avatar">{{ user?.avatar || '👤' }}</span>
              <span class="chip-name">{{ user?.name }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 内容区 -->
      <main class="content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { NOTICES } from '@/mock'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const user = computed(() => userStore.user)

// ===== 通知消息（已读状态持久化到本地） =====
const notices = NOTICES
const READ_KEY = 'campus_read_notices'

function loadReadIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(READ_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const readIds = ref(loadReadIds())
const unreadCount = computed(() => notices.filter((n) => !readIds.value.includes(n.id)).length)

function persistRead() {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify(readIds.value))
  } catch {
    /* 忽略存储异常 */
  }
}
function isRead(id) {
  return readIds.value.includes(id)
}
function markRead(id) {
  if (!readIds.value.includes(id)) {
    readIds.value.push(id)
    persistRead()
  }
}
function markAllRead() {
  readIds.value = notices.map((n) => n.id)
  persistRead()
}

function onCommand(command) {
  if (command === 'profile') {
    router.push('/center/profile')
  } else if (command === 'logout') {
    ElMessageBox.confirm('确定要退出当前账号吗？', '退出登录', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        userStore.logout()
        ElMessage.success('已退出登录')
        router.replace('/login')
      })
      .catch(() => {})
  }
}
</script>

<style scoped lang="scss">
.main-layout {
  height: 100%;
}

.inner-container {
  flex: 1;
  min-width: 0;
  flex-direction: column;
}

.sidebar {
  width: 240px;
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 22px 20px;
  color: #fff;
}
.logo-icon {
  font-size: 26px;
}
.logo-text {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 1px;
}

.side-menu {
  border-right: none;
  flex: 1;

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    border-radius: 10px;
    margin: 4px 12px;
    height: 46px;
  }
  :deep(.el-menu-item.is-active) {
    background: var(--gradient) !important;
  }
}

.topbar {
  height: 60px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(31, 39, 51, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
}
.page-title {
  font-size: 17px;
  font-weight: 600;
}
.topbar-right {
  display: flex;
  align-items: center;
  gap: 22px;
}
.topbar-icon {
  cursor: pointer;
  color: var(--text-sub);
}
.user-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f2f6ff;
}
.chip-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gradient);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.chip-name {
  font-size: 14px;
  font-weight: 500;
}

.content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  background: var(--bg);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
