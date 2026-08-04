import { defineStore } from 'pinia'
import { getGoodsList, type GoodsItem } from '../api/goods'

export const useGoodsStore = defineStore('goods', {
  state: () => ({
    goodsList: [] as GoodsItem[],
    total: 0
  }),
  actions: {
    async fetchList(query: any) {
      const res = await getGoodsList(query)
      this.goodsList = res.data.records
      this.total = res.data.total
    }
  }
})