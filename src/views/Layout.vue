<template>
  <div class="layout" :class="{ dark: isDark }">
    <div class="sidebar">
      <div class="sidebar-header">
        <h2>📦 商品管理</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        background-color="transparent"
        text-color="var(--sidebar-text)"
        active-text-color="var(--sidebar-active)"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/dashboard">
          <el-icon><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg></el-icon>
          <span>数据仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/goods">
          <el-icon><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg></el-icon>
          <span>商品管理</span>
        </el-menu-item>
        <el-menu-item index="/logs">
          <el-icon><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></el-icon>
          <span>操作日志</span>
        </el-menu-item>
      </el-menu>

      <div class="sidebar-footer">
        <el-button text @click="toggleTheme" class="theme-btn">
          <span>{{ isDark ? '☀️ 浅色模式' : '🌙 深色模式' }}</span>
        </el-button>
        <el-button text @click="logout" class="logout-btn">
          <span>🚪 退出登录</span>
        </el-button>
      </div>
    </div>

    <div class="main-area">
      <div class="top-bar">
        <div class="page-title">{{ pageTitle }}</div>
        <div class="top-bar-right">
          <span class="user-info">管理员</span>
        </div>
      </div>
      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../store'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isDark = ref(localStorage.getItem('theme') === 'dark')

const activeMenu = computed(() => route.path)

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    '/dashboard': '数据仪表盘',
    '/goods': '商品管理',
    '/logs': '操作日志'
  }
  return map[route.path] || '商品管理系统'
})

const handleMenuSelect = (index: string) => {
  router.push(index)
}

const toggleTheme = () => {
  isDark.value = !isDark.value
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}

// 初始化主题
document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
</script>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  background: var(--layout-bg);
  color: var(--layout-text);
  --sidebar-bg: #1e293b;
  --sidebar-text: #94a3b8;
  --sidebar-active: #60a5fa;
  --layout-bg: #f1f5f9;
  --layout-text: #1e293b;
  --content-bg: #ffffff;
  --topbar-bg: #ffffff;
  --topbar-border: #e2e8f0;
}

.layout.dark {
  --sidebar-bg: #0f172a;
  --sidebar-text: #64748b;
  --sidebar-active: #38bdf8;
  --layout-bg: #0b1120;
  --layout-text: #e2e8f0;
  --content-bg: #1e293b;
  --topbar-bg: #1e293b;
  --topbar-border: #334155;
}

.sidebar {
  width: 220px;
  min-width: 220px;
  background: var(--sidebar-bg);
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255,255,255,0.06);
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.sidebar-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #f1f5f9;
  margin: 0;
}

.sidebar-menu {
  flex: 1;
  border-right: none !important;
  padding: 8px;
}

.sidebar-menu .el-menu-item {
  border-radius: 8px;
  margin: 2px 0;
  font-size: 14px;
}

.sidebar-menu .el-menu-item.is-active {
  background: rgba(96, 165, 250, 0.15) !important;
}

.sidebar-footer {
  padding: 12px;
  border-top: 1px solid rgba(255,255,255,0.06);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.theme-btn,
.logout-btn {
  color: var(--sidebar-text) !important;
  justify-content: flex-start;
  font-size: 13px;
  width: 100%;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  height: 56px;
  min-height: 56px;
  background: var(--topbar-bg);
  border-bottom: 1px solid var(--topbar-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.page-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--layout-text);
}

.user-info {
  font-size: 13px;
  color: var(--sidebar-text);
  background: rgba(96, 165, 250, 0.1);
  padding: 4px 12px;
  border-radius: 12px;
}

.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: var(--layout-bg);
}
</style>
