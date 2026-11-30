<template>
  <div class="center page-container">
    <el-row :gutter="20">
      <!-- 左侧资料概览 + 菜单 -->
      <el-col :xs="24" :md="7">
        <el-card class="profile-card">
          <div class="profile-head">
            <div class="avatar">{{ user?.avatar || '👤' }}</div>
            <div class="name">{{ user?.name }}</div>
            <el-tag round effect="light" class="role-tag">{{ userStore.roleLabel }}</el-tag>
          </div>
          <ul class="profile-meta">
            <li>{{ accountLabel }}：{{ user?.username }}</li>
            <li>工/学号：{{ user?.id }}</li>
            <li>学院：{{ user?.college }}</li>
            <li>专业/部门：{{ user?.major }}</li>
          </ul>

          <el-menu :default-active="route.path" class="center-menu" router>
            <el-menu-item index="/center/profile">
              <el-icon><User /></el-icon><span>个人资料</span>
            </el-menu-item>
            <el-menu-item index="/center/enrolls">
              <el-icon><Tickets /></el-icon><span>我的报名</span>
            </el-menu-item>
            <el-menu-item index="/center/clubs">
              <el-icon><HomeFilled /></el-icon><span>我的社团</span>
            </el-menu-item>
            <el-menu-item index="/center/favorites">
              <el-icon><Star /></el-icon><span>我的收藏</span>
            </el-menu-item>
            <el-menu-item index="/center/points">
              <el-icon><Medal /></el-icon><span>我的积分</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>

      <!-- 右侧子路由 -->
      <el-col :xs="24" :md="17">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ACCOUNT_LABEL } from '@/utils/constants'

const route = useRoute()
const userStore = useUserStore()
const user = computed(() => userStore.user)
const accountLabel = computed(() => ACCOUNT_LABEL[userStore.role] || '学号')
</script>

<style scoped lang="scss">
.profile-card {
  :deep(.el-card__body) {
    padding: 24px;
  }
}
.profile-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
}
.name {
  font-size: 19px;
  font-weight: 700;
}
.role-tag {
  color: var(--primary);
}
.profile-meta {
  list-style: none;
  margin: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
  color: var(--text-sub);
}
.center-menu {
  border-right: none;
  :deep(.el-menu-item) {
    border-radius: 10px;
  }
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
