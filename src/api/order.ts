// src/api/order.ts
import type { Order, OrderQuery, PageResult } from '@/types';
import request from '@/utils/request';

/**
 * 获取订单列表（分页）
 * @param params 查询参数
 */
export const getOrderListApi = (params: OrderQuery) => {
  return request.get<PageResult<Order>>('/orders', { params });
};

/**
 * 获取订单详情
 * @param id 订单ID
 */
export const getOrderDetailApi = (id: string) => {
  return request.get<Order>(`/orders/${id}`);
};

/**
 * 更新订单状态（如发货、取消）
 * @param id 订单ID
 * @param status 新状态
 */
export const updateOrderStatusApi = (id: string, status: string) => {
  return request.put(`/orders/${id}/status`, { status });
};
