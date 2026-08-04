import request from '../utils/request'

export interface LogItem {
  id: number
  time: string
  action: string
  target: string
  detail: string
  operator: string
}

export function getLogList(params: any) {
  return request({
    url: '/log/list',
    method: 'GET',
    params
  })
}
