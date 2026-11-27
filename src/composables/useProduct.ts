import { getProductListApi, updateProductStatusApi, } from '@/api/product';
import type { Product, ProductQuery } from "@/types";
import { ElMessage } from "element-plus";
import { reactive, ref } from "vue";

export function useProduct() {
    const loading = ref(false);
    const productList = ref<Product[]>([]);
    const total = ref(0);

    const query = reactive<ProductQuery>({
        page: 1,
        pageSize: 10,
        name: '',
    });

    const fetchProductList = async () => {
        loading.value = true;

        try {
            const res = await getProductListApi(query);
            productList.value = res.list;
            total.value = res.total;
        } finally {
            loading.value = false;
        }
    };

    // 上下架切换
    const toggleStatus = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'ON_SALE' ? 'OFF_SALE' : 'ON_SALE';

        try {
            await updateProductStatusApi(id, newStatus);
            ElMessage.success(newStatus === 'ON_SALE' ? '上架成功' : '下架成功');

            fetchProductList();
        } catch(error) {
            console.error(error);
        }
    };

    return {
        loading,
        productList,
        total,
        query,
        fetchProductList,
        toggleStatus,
    }
}