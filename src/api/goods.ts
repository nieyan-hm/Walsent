import request from '../utils/request'

// 商品TS类型
export interface GoodsItem {
  id?: number
  name: string
  price: number
  stock: number
  category?: string
}

// 获取商品分类列表
export function getCategories() {
  return request<string[]>({
    url: '/goods/categories',
    method: 'GET'
  })
}

// 获取商品分页列表
export function getGoodsList(params: any) {
  return request({
    url: '/goods/list',
    method: 'GET',
    params
  })
}

// 新增商品
export function addGoods(data: GoodsItem) {
  return request({
    url: '/goods/add',
    method: 'POST',
    data
  })
}

// 编辑商品
export function editGoods(data: GoodsItem) {
  return request({
    url: '/goods/edit',
    method: 'PUT',
    data
  })
}

// 删除商品
export function delGoods(id: number) {
  return request({
    url: `/goods/${id}`,
    method: 'DELETE'
  })
}

// 批量导入商品
export function importGoods(list: GoodsItem[]) {
  return request({
    url: '/goods/import',
    method: 'POST',
    data: { list }
  })
}
