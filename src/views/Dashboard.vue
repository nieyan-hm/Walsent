<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card" v-for="card in statCards" :key="card.label">
        <div class="stat-icon" :style="{ background: card.bg }">{{ card.icon }}</div>
        <div class="stat-info">
          <div class="stat-value">{{ card.value }}</div>
          <div class="stat-label">{{ card.label }}</div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-row">
      <div class="chart-card">
        <h3>价格分布</h3>
        <div ref="priceChartRef" class="chart"></div>
      </div>
      <div class="chart-card">
        <h3>库存水平</h3>
        <div ref="stockChartRef" class="chart"></div>
      </div>
      <div class="chart-card">
        <h3>分类分布</h3>
        <div ref="categoryChartRef" class="chart"></div>
      </div>
    </div>

    <!-- Top 5 最贵商品 -->
    <div class="chart-card full-width">
      <h3>🏆 价格 Top 5 商品</h3>
      <el-table :data="stats?.topExpensive || []" border stripe size="small">
        <el-table-column label="排名" type="index" width="60" />
        <el-table-column label="商品名称" prop="name" />
        <el-table-column label="价格" width="120">
          <template #default="{ row }">
            <span class="price">¥{{ row.price.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="库存" width="100">
          <template #default="{ row }">
            <el-tag :type="row.stock > 100 ? 'success' : row.stock > 50 ? 'warning' : 'danger'" size="small">
              {{ row.stock }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getDashboardStats, type DashboardStats } from '../api/dashboard'
import { ElMessage } from 'element-plus'

const stats = ref<DashboardStats>()

const priceChartRef = ref<HTMLDivElement>()
const stockChartRef = ref<HTMLDivElement>()
const categoryChartRef = ref<HTMLDivElement>()
let priceChart: echarts.ECharts | null = null
let stockChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null

const statCards = ref([
  { icon: '📦', label: '商品总数', value: 0, bg: '#e0f2fe' },
  { icon: '📊', label: '总库存量', value: 0, bg: '#dcfce7' },
  { icon: '💰', label: '库存总价值', value: '¥0', bg: '#fef9c3' },
  { icon: '🏷️', label: '平均单价', value: '¥0', bg: '#f3e8ff' }
])

const fetchStats = async () => {
  try {
    const res: any = await getDashboardStats()
    const data: DashboardStats = res.data
    stats.value = data

    statCards.value = [
      { icon: '📦', label: '商品总数', value: data.totalGoods, bg: '#e0f2fe' },
      { icon: '📊', label: '总库存量', value: data.totalStock.toLocaleString(), bg: '#dcfce7' },
      { icon: '💰', label: '库存总价值', value: `¥${data.totalValue.toLocaleString()}`, bg: '#fef9c3' },
      { icon: '🏷️', label: '平均单价', value: `¥${data.avgPrice.toLocaleString()}`, bg: '#f3e8ff' }
    ]

    await nextTick()
    renderCharts(data)
  } catch {
    ElMessage.error('获取统计数据失败')
  }
}

const renderCharts = (data: DashboardStats) => {
  // 价格分布柱状图
  if (priceChartRef.value) {
    priceChart = echarts.init(priceChartRef.value)
    priceChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: data.priceDistribution.map(d => d.range),
        axisLabel: { fontSize: 12 }
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{
        type: 'bar',
        data: data.priceDistribution.map(d => d.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#60a5fa' },
            { offset: 1, color: '#3b82f6' }
          ]),
          borderRadius: [6, 6, 0, 0]
        },
        label: {
          show: true,
          position: 'top',
          fontSize: 12
        }
      }]
    })
  }

  // 库存水平饼图
  if (stockChartRef.value) {
    stockChart = echarts.init(stockChartRef.value)
    stockChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: '{b}: {c} ({d}%)',
          fontSize: 12
        },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: 'bold' }
        },
        data: data.stockLevels.map(d => ({
          value: d.value,
          name: d.name,
          itemStyle: {
            color: d.name.includes('高') ? '#34d399' :
                   d.name.includes('中') ? '#fbbf24' : '#f87171'
          }
        }))
      }]
    })
  }

  // 分类分布饼图
  if (categoryChartRef.value) {
    categoryChart = echarts.init(categoryChartRef.value)
    categoryChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: '{b}: {c} ({d}%)',
          fontSize: 12
        },
        data: data.categoryDistribution.map((d, i) => ({
          value: d.value,
          name: d.name,
          itemStyle: {
            color: ['#60a5fa', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'][i % 5]
          }
        }))
      }]
    })
  }
}

const handleResize = () => {
  priceChart?.resize()
  stockChart?.resize()
  categoryChart?.resize()
}

onMounted(() => {
  fetchStats()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  priceChart?.dispose()
  stockChart?.dispose()
  categoryChart?.dispose()
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
}

.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: var(--content-bg);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--layout-text);
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #94a3b8;
  margin-top: 2px;
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.chart-card {
  background: var(--content-bg);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}

.chart-card h3 {
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 12px;
  color: var(--layout-text);
}

.chart {
  width: 100%;
  height: 280px;
}

.full-width {
  grid-column: 1 / -1;
}

@media (max-width: 1100px) {
  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
