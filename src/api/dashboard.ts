import request from '../utils/request'

export interface DashboardStats {
  totalGoods: number
  totalStock: number
  totalValue: number
  avgPrice: number
  priceDistribution: { range: string; count: number }[]
  stockLevels: { name: string; value: number }[]
  categoryDistribution: { name: string; value: number }[]
  topExpensive: { id: number; name: string; price: number; stock: number }[]
}

export function getDashboardStats() {
  return request<DashboardStats>({
    url: '/goods/stats',
    method: 'GET'
  })
}
