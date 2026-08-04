import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器：自动携带token
service.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = token
  }
  return config
})

// 响应拦截器：统一错误提示
service.interceptors.response.use(
  res => res.data,
  err => {
    ElMessage.error(err.response?.data?.msg || '网络请求失败')
    return Promise.reject(err)
  }
)

export default service