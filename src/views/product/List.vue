<template>
    <div class="product-container">
        <el-card shadow="never">
            <template #header>
                <div class="card-header">
                    <span>商品管理</span>
                    <el-button type="primary" :icon="Plus">新增商品</el-button>
                </div>
            </template>

            <el-table v-loading="loading" :data="productList" border stripe>
                <el-table-column prop="name" label="商品名称" min-width="150" />
                <el-table-column label="规格" min-width="200">
                    <template #default="{row}">
                        <div v-for="(spec, idx) in row.specs" :key="idx" class="spec-line">
                            {{ spec.name }}: {{ spec.values.join(', ') }}
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="状态" prop="status" width="100">
                    <template #default="{row}">
                        <el-tag :type="row.status === 'ON_SALE' ? 'success' : 'info'">
                            {{ row.status === 'ON_SALE' ? '销售中' : '已下架' }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{row}">
                        <el-button link type="primary" @click="toggleStatus(row.id, row.status)">
                            {{ row.status === 'ON_SALE' ? '下架' : '上架' }}
                        </el-button>
                        <el-button link type="primary">编辑</el-button>
                        <el-button link type="danger" v-permission="['admin']">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <div class="pagination">
                <el-pagination
                    v-model:current-page="query.page"
                    v-model:page-size="query.pageSize"
                    :total="total"
                    layout="total, prev, pager, next"
                    @current-change="fetchProductList"
                />
            </div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { useProduct } from '@/composables/useProduct';
import { Plus } from '@element-plus/icons-vue';
import { onMounted } from 'vue';

const {
    loading,
    productList,
    total,
    query,
    fetchProductList,
    toggleStatus,
} = useProduct();

onMounted(() => {
    fetchProductList();
});

// 格式化规格显示
const formatSpecs = (specs: any[]) => {
    return specs.map(s => `${s.name}: ${s.values.join('/')}`).join(' | ');
};
</script>

<style>
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.spec-line {
    font-size: 12px;
    color: #666;
}

.pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
}
</style>