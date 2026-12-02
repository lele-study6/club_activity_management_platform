<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElContainer, ElAside, ElHeader, ElMain, ElMenu, ElMenuItem,
  ElBreadcrumb, ElBreadcrumbItem, ElDropdown, ElDropdownMenu,
  ElDropdownItem, ElAvatar, ElTag, ElButton, ElMessageBox, ElDrawer,
} from 'element-plus'
import 'element-plus/dist/index.css'
import { useUserStore } from '@/stores/user'

const user = useUserStore()
const route = useRoute()
const router = useRouter()

const COLLAPSE_KEY = 'cap:aside-collapsed'
const collapsed = ref(localStorage.getItem(COLLAPSE_KEY) === '1')

function toggleAside() {
  collapsed.value = !collapsed.value
  localStorage.setItem(COLLAPSE_KEY, collapsed.value ? '1' : '0')
}

/** 窄屏下侧边栏隐藏，改由抽屉承载同一套菜单 */
const drawerVisible = ref(false)
const isNarrow = ref(false)
let mediaQuery

function syncViewport(event) {
  isNarrow.value = event.matches
  if (!event.matches) drawerVisible.value = false
}

onMounted(() => {
  if (typeof window === 'undefined' || !window.matchMedia) return
  mediaQuery = window.matchMedia('(max-width: 960px)')
  isNarrow.value = mediaQuery.matches
  if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', syncViewport)
  else mediaQuery.addListener(syncViewport)
})

onBeforeUnmount(() => {
  if (!mediaQuery) return
  if (mediaQuery.removeEventListener) mediaQuery.removeEventListener('change', syncViewport)
  else mediaQuery.removeListener(syncViewport)
})

/** 合并两条分支的菜单：通用入口 + 角色专属入口 */
const menus = computed(() => {
  const items = [
    { path: '/dashboard', label: '首页概览', icon: 'Odometer' },
    { path: '/activities', label: '活动列表', icon: 'Grid' },
  ]
  if (user.isStudent) {
    items.push({ path: '/student/activities', label: '学生活动', icon: 'Flag' })
  }
  if (user.canPublish) {
    items.push({ path: '/publish', label: '发布活动', icon: 'Plus' })
  }
  items.push({ path: '/notices', label: user.canPublish ? '公告管理' : '公告中心', icon: 'Bell' })
  items.push({ path: '/center', label: '个人中心', icon: 'User' })
  if (user.isAdmin) {
    items.push({ path: '/admin/audit', label: '活动审核', icon: 'CircleCheck' })
    items.push({ path: '/admin/users', label: '用户管理', icon: 'UserFilled' })
  }
  return items
})

const activeMenu = computed(() => {
  const hit = menus.value.find((m) => route.path === m.path || route.path.startsWith(m.path + '/'))
  return hit ? hit.path : ''
})

const asideWidth = computed(() => (collapsed.value ? '64px' : '200px'))
const profile = computed(() => user.user || {})

async function onLogout() {
  await ElMessageBox.confirm('确定退出登录吗？', '提示', {
    type: 'warning',
    confirmButtonText: '退出',
    cancelButtonText: '取消',
  })
  user.logout()
  router.replace('/login')
}

function onCommand(cmd) {
  if (cmd === 'logout') onLogout()
  else router.push('/center')
}
</script>

<template>
  <el-container class="pc-shell" :class="{ 'pc-shell--narrow': isNarrow }">
    <el-aside :width="asideWidth" class="shell-aside" :class="{ collapsed }">
      <div class="brand">
        <span class="brand-dot" />
        <span v-show="!collapsed">校园社团平台</span>
      </div>
      <el-menu :default-active="activeMenu" router :collapse="collapsed" class="shell-menu">
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <el-icon><component :is="m.icon" /></el-icon>
          <template #title>{{ m.label }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="shell-header">
        <div class="header-left">
          <el-button link type="primary" class="menu-btn" aria-label="打开菜单" @click="drawerVisible = true">
            ☰
          </el-button>
          <el-button link type="primary" class="collapse-btn" @click="toggleAside">
            {{ collapsed ? '»' : '«' }}
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ route.meta.title || '工作台' }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <el-dropdown trigger="click" @command="onCommand">
          <span class="user-box">
            <el-avatar :size="28">{{ (profile.name || '?').slice(0, 1) }}</el-avatar>
            <el-tag size="small" type="success">{{ user.roleLabel }}</el-tag>
            <span class="name">{{ profile.clubName || profile.name }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="shell-main">
        <div class="page-body">
          <router-view />
        </div>
      </el-main>
    </el-container>

    <el-drawer
      v-model="drawerVisible"
      direction="ltr"
      size="240px"
      :with-header="false"
      class="shell-drawer"
    >
      <div class="brand drawer-brand">
        <span class="brand-dot" />
        <span>校园社团平台</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        :collapse="false"
        class="shell-menu"
        @select="drawerVisible = false"
      >
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <el-icon><component :is="m.icon" /></el-icon>
          <template #title>{{ m.label }}</template>
        </el-menu-item>
      </el-menu>
    </el-drawer>
  </el-container>
</template>

<style scoped>
.pc-shell { min-height: 100vh; background: var(--bg); }
.shell-aside { background: #fff; border-right: 1px solid var(--line); transition: width 0.2s; overflow: hidden; }
.shell-aside.collapsed .brand { justify-content: center; }
.brand { display: flex; align-items: center; gap: 8px; height: 56px; padding: 0 16px; font-size: 15px; font-weight: 600; color: var(--brand); white-space: nowrap; }
.brand-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--brand); flex: 0 0 auto; }
.shell-menu { border-right: none; }
.shell-header { display: flex; align-items: center; justify-content: space-between; background: #fff; border-bottom: 1px solid var(--line); }
.header-left { display: flex; align-items: center; gap: 12px; }
.collapse-btn { font-size: 16px; }
.menu-btn { display: none; font-size: 20px; line-height: 1; }
.user-box { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.name { font-size: 13px; color: #646566; }
.shell-main { padding: 20px; }
.page-body { max-width: 1180px; margin: 0 auto; }
.drawer-brand { border-bottom: 1px solid var(--line); }
.shell-drawer :deep(.el-drawer__body) { padding: 0; }
@media (max-width: 960px) {
  .shell-aside { display: none; }
  .collapse-btn { display: none; }
  .menu-btn { display: inline-flex; }
  .shell-main { padding: 12px; }
  .header-left { gap: 8px; }
}
</style>
