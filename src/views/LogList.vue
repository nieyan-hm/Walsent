<template>
  <div class="log-page">
    <div class="filter-bar">
      <el-input v-model="query.keyword" placeholder="搜索商品名/详情" clearable style="width: 220px" @clear="getList" @keyup.enter="getList" />
      <el-select v-model="query.action" placeholder="操作类型" clearable style="width: 130px" @change="getList">
        <el-option label="新增" value="新增" />
        <el-option label="编辑" value="编辑" />
        <el-option label="删除" value="删除" />
        <el-option label="导入" value="导入" />
      </el-select>
      <el-button type="primary" @click="getList">查询</el-button>
      <el-button @click="resetQuery">重置</el-button>
    </div>

    <el-table :data="logList" border stripe style="width: 100%">
      <el-table-column label="ID" prop="id" width="60" />
      <el-table-column label="操作时间" prop="time" width="180" />
      <el-table-column label="操作类型" width="90">
        <template #default="{ row }">
          <el-tag :type="actionType(row.action)" effect="dark" size="small">{{ row.action }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作对象" prop="target" min-width="160" />
      <el-table-column label="详情" prop="detail" min-width="280" show-overflow-tooltip />
      <el-table-column label="操作人" prop="operator" width="90" />
    </el-table>

    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @change="getList"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getLogList, type LogItem } from '../api/log'

const logList = ref<LogItem[]>([])
const total = ref(0)

const query = reactive({
  keyword: '',
  action: '',
  pageNum: 1,
  pageSize: 10
})

const actionType = (action: string) => {
  const map: Record<string, 'success' | 'warning' | 'danger' | 'primary'> = {
    '新增': 'success',
    '编辑': 'primary',
    '删除': 'danger',
    '导入': 'warning'
  }
  return map[action] || 'info'
}

const getList = async () => {
  const params: Record<string, any> = {}
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== null) params[k] = v
  })
  const res: any = await getLogList(params)
  logList.value = res.data.records
  total.value = res.data.total
}

const resetQuery = () => {
  query.keyword = ''
  query.action = ''
  query.pageNum = 1
  getList()
}

onMounted(() => getList())
</script>

<style scoped>
.log-page {
  max-width: 1200px;
}

.filter-bar {
  background: var(--content-bg);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.el-table {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
