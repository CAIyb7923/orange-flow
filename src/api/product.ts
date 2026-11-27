import type { PageResult, Product } from '@/types';
import request from '@/utils/request';

export interface ProductQuery {
    page: number;
    pageSize: number;
    name?: string;
    status?: string;
}

/**
 * 获取商品列表
 */
export const getProductListApi = (params: ProductQuery) => {
    return request.get<PageResult<Product>>('/products', { params });
};

/**
 * 创建/更新商品
 */
export const saveProductApi = (data: Partial<Product>) => {
    return request.post('/products', data);
};

/**
 * 上下架商品
 * @param id 
 * @param status 
 */
export const updateProductStatusApi = (id: string, status: string) => {
    return request.put(`/products/${id}/status`, { status });
};
