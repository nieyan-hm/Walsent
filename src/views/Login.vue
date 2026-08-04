<template>
  <div class="login-box">
    <el-card style="width: 400px; margin: 120px auto;">
      <h2 style="text-align: center;">商品管理系统登录</h2>
      <el-form :model="loginForm">
        <el-form-item label="账号">
          <el-input v-model="loginForm.username"></el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" show-password></el-input>
        </el-form-item>
        <el-button type="primary" block @click="login">登录</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '../store'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const router = useRouter()
const loginForm = ref({ username: 'admin', password: '123456' })

// 模拟登录
const login = () => {
  const mockToken = 'admin-666-token'
  userStore.setToken(mockToken)
  ElMessage.success('登录成功')
  router.push('/goods')
}
</script>