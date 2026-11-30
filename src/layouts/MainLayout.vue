<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElContainer, ElAside, ElHeader, ElMain, ElMenu, ElMenuItem,
  ElBreadcrumb, ElBreadcrumbItem, ElDropdown, ElDropdownMenu,
  ElDropdownItem, ElAvatar, ElTag, ElButton, ElMessageBox,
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

const MENU_BY_ROLE = {
  admin: [
    { path: '/admin/audit', label: '活动审核' },
    { path: '/activities', label: '活动预览' },
  ],
  club: [
    { path: '/club', label: '我的活动' },
    { path: '/publish', label: '发布活动' },
  ],
}
const menus = computed(() => MENU_BY_ROLE[user.role] || [])

const activeMenu = computed(() => {
  const hit = menus.value.find((m) => route.path === m.path || route.path.startsWith(m.path + '/'))
  return hit ? hit.path : ''
})

const asideWidth = computed(() => (collapsed.value ? '64px' : '200px'))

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
  <el-container class="pc-shell">
    <el-aside :width="asideWidth" class="shell-aside" :class="{ collapsed }">
      <div class="brand">
        <span class="brand-dot" />
        <span v-show="!collapsed">校园社团平台</span>
      </div>
      <el-menu :default-active="activeMenu" router :collapse="collapsed" class="shell-menu">
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <span>{{ m.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="shell-header">
        <div class="header-left">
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
            <el-avatar :size="28">{{ (user.name || '?').slice(0, 1) }}</el-avatar>
            <el-tag size="small" type="success">{{ user.roleLabel }}</el-tag>
            <span class="name">{{ user.clubName || user.name }}</span>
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
.user-box { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.name { font-size: 13px; color: #646566; }
.shell-main { padding: 20px; }
.page-body { max-width: 1180px; margin: 0 auto; }
@media (max-width: 960px) {
  .shell-aside { display: none; }
  .shell-main { padding: 12px; }
}
</style>
