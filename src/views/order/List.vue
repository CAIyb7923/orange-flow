<!-- src/views/order/List.vue -->
<script setup lang="ts">
import { useOrder } from '@/composables/useOrder';
import type { OrderStatus } from '@/types';

// 引入组合式函数，解构出状态和方法
const {
  loading,
  orderList,
  total,
  query,
  handleSearch,
  handlePageChange,
  handleStatusUpdate,
} = useOrder();

// 状态映射配置（用于展示标签和颜色）
const statusMap: Record<OrderStatus, { label: string; type: string }> = {
  PENDING_PAYMENT: { label: '待付款', type: 'warning' },
  PENDING_SHIPMENT: { label: '待发货', type: 'primary' },
  PENDING_RECEIPT: { label: '待收货', type: 'info' },
  COMPLETED: { label: '已完成', type: 'success' },
  CANCELLED: { label: '已取消', type: 'danger' },
};

// 计算属性：获取状态标签配置
const getStatusConfig = (status: OrderStatus) => statusMap[status] || { label: '未知', type: 'info' };

// 格式化金额
const formatAmount = (amount: number) => `¥${amount.toFixed(2)}`;
</script>

<template>
  <div class="order-list-container">
    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="订单号/手机号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable>
            <el-option label="待付款" value="PENDING_PAYMENT" />
            <el-option label="待发货" value="PENDING_SHIPMENT" />
            <el-option label="待收货" value="PENDING_RECEIPT" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已取消" value="CANCELLED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="orderList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="customerName" label="客户" width="120" />
        <el-table-column prop="customerPhone" label="手机号" width="140" />
        
        <el-table-column label="商品详情" min-width="200">
          <template #default="{ row }">
            <div v-for="item in row.items" :key="item.skuId" class="product-item">
              {{ item.productName }} ({{ item.skuSpec }}) x {{ item.quantity }}
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="totalAmount" label="金额" width="120">
          <template #default="{ row }">
            <span class="amount">{{ formatAmount(row.totalAmount) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusConfig(row.status).type">
              {{ getStatusConfig(row.status).label }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="下单时间" width="180" />

        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <!-- 根据状态显示不同操作按钮 -->
            <el-button
              v-if="row.status === 'PENDING_SHIPMENT'"
              type="primary"
              link
              @click="handleStatusUpdate(row.id, 'PENDING_RECEIPT', '发货')"
            >
              发货
            </el-button>
            <el-button
              v-if="row.status === 'PENDING_PAYMENT'"
              type="danger"
              link
              @click="handleStatusUpdate(row.id, 'CANCELLED', '取消')"
            >
              取消
            </el-button>
            <el-button type="primary" link>详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.order-list-container {
  padding: 20px;
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .product-item {
    font-size: 12px;
    line-height: 1.5;
  }
  
  .amount {
    color: #f56c6c;
    font-weight: bold;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
