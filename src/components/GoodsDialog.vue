<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑商品' : '新增商品'" width="480px" @close="resetForm">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="商品名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入商品名称" maxlength="50" show-word-limit />
      </el-form-item>
      <el-form-item label="商品分类" prop="category">
        <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
      </el-form-item>
      <el-form-item label="商品价格" prop="price">
        <el-input-number v-model="form.price" :min="0.01" :precision="2" :step="100" style="width: 100%" placeholder="请输入价格" />
      </el-form-item>
      <el-form-item label="库存数量" prop="stock">
        <el-input-number v-model="form.stock" :min="0" :step="10" style="width: 100%" placeholder="请输入库存" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">
        {{ submitting ? '提交中...' : '确认提交' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { type GoodsItem, getCategories } from '../api/goods'

const emit = defineEmits(['submit'])
const visible = ref(false)
const formRef = ref<FormInstance>()
const submitting = ref(false)
const categories = ref<string[]>([])
const editId = ref<number | undefined>()

const isEdit = computed(() => !!editId.value)

const form = ref<GoodsItem>({
  name: '',
  category: '',
  price: 0,
  stock: 0
})

// 表单校验规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '名称长度 2-50 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入商品价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '价格必须大于 0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能为负数', trigger: 'blur' }
  ]
}

// 打开弹窗，编辑时回填数据
const open = async (row?: GoodsItem) => {
  editId.value = row?.id
  if (row) {
    form.value = { ...row }
  } else {
    form.value = { name: '', category: categories.value[0] || '', price: 0, stock: 0 }
  }
  visible.value = true
  // 加载分类列表
  if (categories.value.length === 0) {
    try {
      const res: any = await getCategories()
      categories.value = res.data
      if (!row) form.value.category = categories.value[0] || ''
    } catch { /* 忽略分类加载失败 */ }
  }
}

// 重置表单
const resetForm = () => {
  formRef.value?.clearValidate()
  form.value = { name: '', category: categories.value[0] || '', price: 0, stock: 0 }
  editId.value = undefined
}

// 提交事件抛出父组件（带校验）
const handleSubmit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    emit('submit', { ...form.value, id: editId.value })
    visible.value = false
  } finally {
    submitting.value = false
  }
}

defineExpose({ open })
</script>
