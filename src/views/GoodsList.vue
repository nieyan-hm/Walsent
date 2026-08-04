<template>
  <div class="goods-page">
    <!-- 筛选区域 -->
    <div class="filter-bar">
      <div class="filter-row">
        <el-input v-model="query.name" placeholder="商品名称搜索" clearable style="width: 160px" @clear="getList" @keyup.enter="getList" />
        <el-select v-model="query.category" placeholder="分类" clearable style="width: 110px" @change="getList">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
        <el-input v-model.number="query.minPrice" placeholder="最低价" type="number" style="width: 120px" />
        <span class="sep">—</span>
        <el-input v-model.number="query.maxPrice" placeholder="最高价" type="number" style="width: 120px" />
        <el-input v-model.number="query.minStock" placeholder="最小库存" type="number" style="width: 120px" />
        <span class="sep">—</span>
        <el-input v-model.number="query.maxStock" placeholder="最大库存" type="number" style="width: 120px" />
        <el-button type="primary" @click="getList">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </div>
      <div class="action-row">
        <el-button type="success" @click="dialogRef.open()">+ 新增商品</el-button>
        <el-button :disabled="!selectedIds.length" type="danger" @click="handleBatchDel">
          批量删除 ({{ selectedIds.length }})
        </el-button>
        <el-button @click="handleExport">📥 导出 CSV</el-button>
        <el-button @click="triggerImport">� 导入 CSV</el-button>
        <input ref="fileInputRef" type="file" accept=".csv" style="display: none" @change="handleImportFile" />
      </div>
    </div>

    <!-- 商品表格 -->
    <el-table
      :data="goodsList"
      border stripe
      style="width: 100%"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
    >
      <el-table-column type="selection" width="45" />
      <el-table-column label="ID" prop="id" width="70" sortable="custom" />
      <el-table-column label="商品名称" prop="name" min-width="170" />
      <el-table-column label="分类" width="90">
        <template #default="{ row }">
          <el-tag effect="plain" size="small">{{ row.category || '未分类' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="价格" prop="price" width="110" sortable="custom">
        <template #default="{ row }">
          <span class="price">¥{{ row.price.toLocaleString() }}</span>
        </template>
      </el-table-column>
      <el-table-column label="库存" prop="stock" width="130" sortable="custom">
        <template #default="{ row }">
          <el-tag
            :type="row.stock > 100 ? 'success' : row.stock > 50 ? 'warning' : 'danger'"
            effect="dark"
            size="small"
          >
            {{ row.stock }}
          </el-tag>
          <small style="margin-left:4px;color:#94a3b8">
            {{ row.stock > 100 ? '充足' : row.stock > 50 ? '一般' : '紧缺' }}
          </small>
        </template>
      </el-table-column>
      <el-table-column label="库存价值" width="120">
        <template #default="{ row }">
          <span class="price">¥{{ (row.price * row.stock).toLocaleString() }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="170" fixed="right">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDel(scope.row.id!)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @change="getList"
      />
    </div>

    <GoodsDialog ref="dialogRef" @submit="submitForm" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useGoodsStore } from '../store/goods'
import GoodsDialog from '../components/GoodsDialog.vue'
import { addGoods, editGoods, delGoods, importGoods, getCategories, type GoodsItem } from '../api/goods'
import { ElMessage, ElMessageBox } from 'element-plus'

const goodsStore = useGoodsStore()
const dialogRef = ref<InstanceType<typeof GoodsDialog>>()
const editId = ref<number | undefined>()
const fileInputRef = ref<HTMLInputElement>()
const loading = ref(false)
const categories = ref<string[]>([])

// 查询参数
const query = reactive({
  name: '',
  category: '' as string,
  pageNum: 1,
  pageSize: 10,
  minPrice: undefined as number | undefined,
  maxPrice: undefined as number | undefined,
  minStock: undefined as number | undefined,
  maxStock: undefined as number | undefined,
  sortField: undefined as string | undefined,
  sortOrder: undefined as string | undefined
})

// 列表数据
const goodsList = ref<GoodsItem[]>([])
const total = ref(0)
const selectedIds = ref<number[]>([])

// 加载分类
const loadCategories = async () => {
  try {
    const res: any = await getCategories()
    categories.value = res.data
  } catch { /* 忽略 */ }
}

const getList = async () => {
  // 清理空参数
  const params: Record<string, any> = {}
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== '' && v !== null) params[k] = v
  })
  loading.value = true
  try {
    await goodsStore.fetchList(params)
    goodsList.value = goodsStore.goodsList
    total.value = goodsStore.total
  } finally {
    loading.value = false
  }
}

// 排序变化
const handleSortChange = (sort: { prop?: string; order?: string }) => {
  query.sortField = sort.prop
  query.sortOrder = sort.order === 'descending' ? 'desc' : 'asc'
  getList()
}

// 选中变化
const handleSelectionChange = (rows: GoodsItem[]) => {
  selectedIds.value = rows.map(r => r.id!).filter(Boolean)
}

// 重置筛选
const resetQuery = () => {
  query.name = ''
  query.category = ''
  query.minPrice = undefined
  query.maxPrice = undefined
  query.minStock = undefined
  query.maxStock = undefined
  query.sortField = undefined
  query.sortOrder = undefined
  query.pageNum = 1
  getList()
}

// 新增/编辑提交
const submitForm = async (data: GoodsItem) => {
  if (editId.value) {
    data.id = editId.value
    await editGoods(data)
    ElMessage.success('编辑成功')
  } else {
    await addGoods(data)
    ElMessage.success('新增成功')
  }
  editId.value = undefined
  getList()
}

const handleEdit = (row: GoodsItem) => {
  editId.value = row.id
  dialogRef.value?.open(row)
}

const handleDel = (id: number) => {
  ElMessageBox.confirm('确认删除该商品？').then(async () => {
    await delGoods(id)
    ElMessage.success('删除成功')
    getList()
  })
}

// 批量删除
const handleBatchDel = () => {
  ElMessageBox.confirm(`确认删除选中的 ${selectedIds.value.length} 个商品？`, '批量删除').then(async () => {
    await Promise.all(selectedIds.value.map(id => delGoods(id)))
    ElMessage.success(`成功删除 ${selectedIds.value.length} 个商品`)
    selectedIds.value = []
    getList()
  })
}

// 导出 CSV
const handleExport = () => {
  const headers = ['ID', '商品名称', '价格', '库存', '库存价值', '分类']
  const rows = goodsList.value.map(g => [
    g.id,
    g.name,
    g.price,
    g.stock,
    g.price * g.stock,
    g.category || ''
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n')

  // 引入 BOM 以支持中文
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `商品列表_${new Date().toLocaleDateString()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

// 触发文件选择
const triggerImport = () => {
  fileInputRef.value?.click()
}

// 解析 CSV 文本为对象数组
const parseCSV = (text: string): Record<string, string>[] => {
  // 去掉 BOM
  const content = text.replace(/^\uFEFF/, '')
  const lines: string[] = []
  let current = ''
  let inQuotes = false
  for (const ch of content) {
    if (ch === '"') {
      inQuotes = !inQuotes
      current += ch
    } else if (ch === ',' && !inQuotes) {
      lines.push(current)
      current = ''
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (current) { lines.push(current); current = '' }
      if (ch === '\r') continue
    } else {
      current += ch
    }
  }
  if (current) lines.push(current)

  // 按行拆分
  const rows: string[][] = []
  let row: string[] = []
  for (const cell of lines) {
    row.push(cell.replace(/^"|"$/g, '').replace(/""/g, '"').trim())
    if (row.length >= 6) {
      rows.push(row)
      row = []
    }
  }
  if (row.length) rows.push(row)

  if (rows.length < 2) throw new Error('CSV 数据为空或格式不正确')

  const headers = rows[0]
  const colMap: Record<string, string> = {
    '商品名称': 'name', '名称': 'name', 'name': 'name',
    '价格': 'price', 'price': 'price',
    '库存': 'stock', 'stock': 'stock',
    '分类': 'category', 'category': 'category'
  }

  return rows.slice(1).map(r => {
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => {
      const key = colMap[h] || h
      obj[key] = r[i] || ''
    })
    return obj
  })
}

// 处理导入文件
const handleImportFile = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  try {
    const text = await file.text()
    const parsed = parseCSV(text)

    // 校验并转换
    const validList: GoodsItem[] = []
    const errors: string[] = []
    parsed.forEach((item, idx) => {
      const name = (item.name || '').trim()
      const price = Number(item.price)
      const stock = Number(item.stock)
      const category = (item.category || '').trim()

      if (!name) { errors.push(`第 ${idx + 2} 行：商品名称不能为空`); return }
      if (isNaN(price) || price <= 0) { errors.push(`第 ${idx + 2} 行：价格无效`); return }
      if (isNaN(stock) || stock < 0) { errors.push(`第 ${idx + 2} 行：库存无效`); return }

      validList.push({
        name,
        price,
        stock,
        category: category || '配件'
      })
    })

    if (validList.length === 0) {
      ElMessage.warning('没有有效数据可导入')
      return
    }

    // 导入
    const res: any = await importGoods(validList)
    ElMessage.success(`成功导入 ${res.data.count} 个商品`)

    if (errors.length > 0) {
      ElMessage.warning(`其中 ${errors.length} 行无效已跳过：${errors.join('；')}`)
    }
    getList()
  } catch (e: any) {
    ElMessage.error(e.message || '导入失败')
  }
}

onMounted(() => {
  loadCategories()
  getList()
})
</script>

<style scoped>
.goods-page {
  max-width: 1400px;
}

.filter-bar {
  background: var(--content-bg);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.sep {
  color: #94a3b8;
  font-size: 13px;
}

.action-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.price {
  color: #f59e0b;
  font-weight: 600;
  font-family: 'Consolas', monospace;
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

.el-tag {
  font-family: 'Consolas', monospace;
}
</style>
