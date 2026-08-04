const express = require('express')
const app = express()

app.use(express.json())

// 商品分类
const categories = ['手机', '电脑', '平板', '耳机', '配件']

// 初始商品数据
let goodsList = [
  { id: 1, name: '华为 Mate 60', price: 6999, stock: 120, category: '手机' },
  { id: 2, name: 'iPhone 15 Pro', price: 8999, stock: 80, category: '手机' },
  { id: 3, name: 'MacBook Air M3', price: 10999, stock: 45, category: '电脑' },
  { id: 4, name: 'iPad Air', price: 4799, stock: 200, category: '平板' },
  { id: 5, name: 'AirPods Pro 2', price: 1899, stock: 300, category: '耳机' },
  { id: 6, name: '小米 14 Ultra', price: 5999, stock: 150, category: '手机' },
  { id: 7, name: 'OPPO Find X7', price: 4999, stock: 90, category: '手机' },
  { id: 8, name: 'vivo X100 Pro', price: 5299, stock: 75, category: '手机' },
  { id: 9, name: '三星 Galaxy S24', price: 7999, stock: 60, category: '手机' },
  { id: 10, name: '荣耀 Magic6', price: 4699, stock: 110, category: '手机' },
  { id: 11, name: '联想 ThinkPad X1', price: 12999, stock: 35, category: '电脑' },
  { id: 12, name: '戴尔 XPS 16', price: 15999, stock: 25, category: '电脑' }
]

let nextId = 13

// 操作日志
let logs = []
let logId = 1

// 记录操作日志
function addLog(action, target, detail) {
  logs.unshift({
    id: logId++,
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
    action,
    target,
    detail,
    operator: 'admin'
  })
}

// GET /goods/categories - 分类列表
app.get('/goods/categories', (req, res) => {
  res.json({ data: categories })
})

// GET /goods/stats - 仪表盘统计数据
app.get('/goods/stats', (req, res) => {
  const totalGoods = goodsList.length
  const totalStock = goodsList.reduce((s, g) => s + g.stock, 0)
  const totalValue = goodsList.reduce((s, g) => s + g.price * g.stock, 0)
  const avgPrice = totalGoods > 0 ? Math.round(totalValue / totalGoods) : 0

  const ranges = [
    { min: 0, max: 1000, label: '0-1k' },
    { min: 1000, max: 3000, label: '1k-3k' },
    { min: 3000, max: 5000, label: '3k-5k' },
    { min: 5000, max: 8000, label: '5k-8k' },
    { min: 8000, max: 12000, label: '8k-12k' },
    { min: 12000, max: Infinity, label: '12k+' }
  ]
  const priceDistribution = ranges.map(r => ({
    range: r.label,
    count: goodsList.filter(g => g.price >= r.min && g.price < r.max).length
  }))

  const stockLevels = [
    { name: '高库存(>100)', value: goodsList.filter(g => g.stock > 100).length },
    { name: '中库存(50-100)', value: goodsList.filter(g => g.stock >= 50 && g.stock <= 100).length },
    { name: '低库存(<50)', value: goodsList.filter(g => g.stock < 50).length }
  ]

  // 分类分布
  const categoryDistribution = categories.map(c => ({
    name: c,
    value: goodsList.filter(g => g.category === c).length
  }))

  const topExpensive = [...goodsList].sort((a, b) => b.price - a.price).slice(0, 5)

  res.json({
    data: {
      totalGoods,
      totalStock,
      totalValue,
      avgPrice,
      priceDistribution,
      stockLevels,
      categoryDistribution,
      topExpensive
    }
  })
})

// GET /goods/list - 分页列表（名称搜索、价格/库存/分类筛选、排序）
app.get('/goods/list', (req, res) => {
  let { name = '', pageNum = '1', pageSize = '10',
        minPrice, maxPrice, minStock, maxStock,
        category, sortField, sortOrder } = req.query

  let filtered = goodsList.filter(g => g.name.includes(name))

  if (minPrice) filtered = filtered.filter(g => g.price >= Number(minPrice))
  if (maxPrice) filtered = filtered.filter(g => g.price <= Number(maxPrice))
  if (minStock) filtered = filtered.filter(g => g.stock >= Number(minStock))
  if (maxStock) filtered = filtered.filter(g => g.stock <= Number(maxStock))
  if (category) filtered = filtered.filter(g => g.category === category)

  if (sortField) {
    const order = sortOrder === 'desc' ? -1 : 1
    filtered.sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      return aVal > bVal ? order : aVal < bVal ? -order : 0
    })
  }

  const total = filtered.length
  const page = parseInt(pageNum)
  const size = parseInt(pageSize)
  const start = (page - 1) * size
  const records = filtered.slice(start, start + size)

  res.json({ data: { records, total } })
})

// POST /goods/add - 新增商品
app.post('/goods/add', (req, res) => {
  const goods = { id: nextId++, ...req.body }
  goodsList.push(goods)
  addLog('新增', goods.name, `单价 ¥${goods.price}，库存 ${goods.stock}，分类 ${goods.category}`)
  res.json({ data: goods })
})

// PUT /goods/edit - 编辑商品
app.put('/goods/edit', (req, res) => {
  const idx = goodsList.findIndex(g => g.id === req.body.id)
  if (idx >= 0) {
    const before = goodsList[idx]
    goodsList[idx] = { ...before, ...req.body }
    addLog('编辑', req.body.name, `价格 ¥${before.price}→¥${goodsList[idx].price}，库存 ${before.stock}→${goodsList[idx].stock}`)
  }
  res.json({ data: true })
})

// DELETE /goods/:id - 删除商品
app.delete('/goods/:id', (req, res) => {
  const id = parseInt(req.params.id)
  const target = goodsList.find(g => g.id === id)
  goodsList = goodsList.filter(g => g.id !== id)
  if (target) {
    addLog('删除', target.name, `单价 ¥${target.price}，库存 ${target.stock}`)
  }
  res.json({ data: true })
})

// POST /goods/import - 批量导入
app.post('/goods/import', (req, res) => {
  const items = req.body.list || []
  const imported = []
  for (const item of items) {
    const goods = { id: nextId++, ...item }
    goodsList.push(goods)
    imported.push(goods)
  }
  if (imported.length > 0) {
    addLog('导入', `${imported.length} 个商品`, `批量导入成功：${imported.map(g => g.name).join('、')}`)
  }
  res.json({ data: { count: imported.length } })
})

// GET /log/list - 操作日志列表
app.get('/log/list', (req, res) => {
  let { pageNum = '1', pageSize = '10', keyword = '', action = '' } = req.query
  let filtered = logs.filter(l =>
    (!keyword || l.target.includes(keyword) || l.detail.includes(keyword)) &&
    (!action || l.action === action)
  )
  const total = filtered.length
  const page = parseInt(pageNum)
  const size = parseInt(pageSize)
  const start = (page - 1) * size
  res.json({ data: { records: filtered.slice(start, start + size), total } })
})

app.listen(3000, () => {
  console.log('Mock server running at http://localhost:3000')
  console.log('Available endpoints:')
  console.log('  GET    /goods/categories')
  console.log('  GET    /goods/stats')
  console.log('  GET    /goods/list')
  console.log('  POST   /goods/add | /goods/edit | /goods/import')
  console.log('  DELETE /goods/:id')
  console.log('  GET    /log/list')
})
