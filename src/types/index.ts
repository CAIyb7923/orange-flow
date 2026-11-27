/**
 * 规格项定义(如: 品种: [蜜橘, 沃柑])
 */
export interface SpecItem {
    name: string; // 规格名(如'品种')
    values: string[]; // 规格值(如['蜜橘', '沃柑'])
}

/**
 * SKU组合（笛卡尔积生成）
 */
export interface SkuCombination {
    specValues: Record<string, string>; // 如{ "品种": "蜜橘", "等级": "精品"}
    price: number;
    stock: number;
    skuCode?: string;
}

/**
 * 商品实体
 */
export interface Product {
    id: string;
    name: string;
    description: string;
    images: string[];
    specs: SpecItem[]; // 规格定义
    skus: SkuCombination[]; // 具体的SKU列表
    status: 'ON_SALE' | 'OFF_SALE';
}

/**
 * 订单状态枚举
 */
export type OrderStatus = 
    | 'PENDING_PAYMENT' // 待付款
    | 'PENDING_SHIPMENT' // 待发货(待采摘)
    | 'PENDING_RECEIPT' // 待收货
    | 'COMPLETED' // 已完成
    | 'CANCELLED'; // 已取消

/**
 * 商品SKU规格
 */
export interface ProductSku {
    id: string;
    variety: string; // 品种
    grade: 'PREMIUM' | 'STANDARD'; // 等级
    weight: number; // 重量(kg)
    price: number; // 单价
    stock: number; // 库存
}

/**
 * 订单商品项
 */
export interface OrderItem {
    skuId: string;
    productName: string;
    skuSpec: string; // 规格描述
    quantity: number;
    price: number;
    totalAmount: number;
}

/**
 * 订单实体
 */
export interface Order {
    id: string;
    orderNo: string;
    customerPhone: string;
    customerName: string;
    status: OrderStatus;
    items: OrderItem[];
    totalAmount: number;
    createTime: string;
    payTime?: string;
    shipTime?: string;
}

/**
 * 订单查询参数
 */
export interface OrderQuery {
    page: number;
    pageSize: number;
    keyword?: string; // 搜索关键词
    status?: OrderStatus;
}

/**
 * 分页响应通用结构
 */
export interface PageResult<T> {
    list: T[];
    total: number;
    page: number;
    pageSize: number;
}

/**
 * API通用响应结构
 */
export interface ApiResponse<T> {
    code: number;
    data: T;
    message: string;
}

/**
 * 用户信息
 */
export interface UserInfo {
  id: string;
  username: string;
  nickname: string;
  avatar?: string;
  roles: string[]; // 角色列表，如 ['admin', 'editor']
  permissions: string[]; // 权限列表，如 ['order:edit', 'product:delete']
}

/**
 * 登录参数
 */
export interface LoginParams {
  username: string;
  password: string;
}

/**
 * 登录返回结果
 */
export interface LoginResult {
  token: string;
  userInfo: UserInfo;
}
