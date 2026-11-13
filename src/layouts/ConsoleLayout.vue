<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showConfirmDialog, showSuccessToast } from 'vant'
import { useUserStore } from '@/store/user'

const user = useUserStore()
const route = useRoute()
const router = useRouter()

const menus = computed(() => {
  if (user.role === 'admin') {
    return [
      { to: '/admin/audit', label: '活动审核', icon: 'records' },
      { to: '/activities', label: '活动预览', icon: 'apps-o' },
    ]
  }
  return [
    { to: '/club', label: '我的活动', icon: 'apps-o' },
    { to: '/publish', label: '发布活动', icon: 'add-o' },
    { to: '/activities', label: '活动广场', icon: 'search' },
  ]
})

async function onLogout() {
  try {
    await showConfirmDialog({
      title: '退出登录',
      message: '退出后需要重新使用账号密码登录，确认继续？',
      confirmButtonText: '退出登录',
      cancelButtonText: '再想想',
    })
    user.logout()
    showSuccessToast('已退出登录')
    router.replace('/login')
  } catch {
    /* 用户取消 */
  }
}
</script>

<template>
  <div class="console">
    <aside class="console__side">
      <div class="console__brand">
        <span class="console__logo">团</span>
        <div>
          <p class="console__brand-name">社团活动平台</p>
          <p class="console__brand-sub">校团委 · 社团联</p>
        </div>
      </div>

      <nav class="console__nav">
        <router-link
          v-for="menu in menus"
          :key="menu.to"
          :to="menu.to"
          class="console__nav-item"
          :class="{ 'is-active': route.path === menu.to }"
        >
          <van-icon :name="menu.icon" />
          <span>{{ menu.label }}</span>
        </router-link>
      </nav>

      <div class="console__user">
        <span class="console__avatar">{{ user.initial }}</span>
        <div class="console__user-info">
          <p class="console__user-name">{{ user.name }}</p>
          <p class="console__user-role">
            {{ user.roleLabel }}<template v-if="user.clubName"> · {{ user.clubName }}</template>
          </p>
        </div>
        <button class="console__logout" type="button" title="退出登录" @click="onLogout">
          <van-icon name="sign" />
        </button>
      </div>
    </aside>

    <main class="console__main">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.console {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

.console__side {
  position: sticky;
  top: 0;
  align-self: flex-start;
  height: 100vh;
  width: 224px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 24px 16px 16px;
  background:
    radial-gradient(120% 60% at 0% 0%, rgba(226, 160, 60, 0.18), transparent 60%),
    linear-gradient(175deg, #0b4a3b 0%, #072e26 100%);
  color: rgba(255, 255, 255, 0.86);
}

.console__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px;
}

.console__logo {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  color: #0b4a3b;
  background: linear-gradient(140deg, #ffffff, #d9efe6);
}

.console__brand-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.02em;
}

.console__brand-sub {
  font-size: 10px;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
}

.console__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.console__nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.72);
  transition: background 0.18s ease, color 0.18s ease;
}

.console__nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.console__nav-item.is-active {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  font-weight: 600;
}

.console__user {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
}

.console__avatar {
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: #b7f0dc;
  background: rgba(255, 255, 255, 0.14);
}

.console__user-info {
  flex: 1;
  min-width: 0;
}

.console__user-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}

.console__user-role {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.console__logout {
  flex: none;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.console__logout:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

.console__main {
  flex: 1;
  min-width: 0;
  padding: 28px 28px 40px;
}

@media (max-width: 900px) {
  .console {
    flex-direction: column;
  }

  .console__side {
    position: static;
    width: 100%;
    height: auto;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
  }

  .console__brand {
    flex: 1;
    min-width: 150px;
  }

  .console__nav {
    flex-direction: row;
    order: 3;
    width: 100%;
    overflow-x: auto;
  }

  .console__nav-item {
    white-space: nowrap;
    padding: 8px 12px;
  }

  .console__user {
    margin-top: 0;
    order: 2;
  }

  .console__main {
    padding: 18px 16px 32px;
  }
}
</style>
