import { getOrderListApi, updateOrderStatusApi } from '@/api/order';
import type { Order, OrderQuery, OrderStatus } from '@/types';
import { ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';

export function useOrder() {
  // 状态定义
  const loading = ref(false);
  const orderList = ref<Order[]>([]);
  const total = ref(0);
  
  // 查询参数
  const query = reactive<OrderQuery>({
    page: 1,
    pageSize: 10,
    keyword: '',
    status: undefined,
  });

  /**
   * 获取订单列表
   */
  const fetchOrderList = async () => {
    loading.value = true;
    try {
      const res = await getOrderListApi(query);
      orderList.value = res.list;
      total.value = res.total;
    } catch (error) {
      console.error('获取订单列表失败:', error);
    } finally {
      loading.value = false;
    }
  };

  /**
   * 处理搜索
   */
  const handleSearch = () => {
    query.page = 1; // 搜索时重置到第一页
    fetchOrderList();
  };

  /**
   * 处理分页变化
   */
  const handlePageChange = (page: number) => {
    query.page = page;
    fetchOrderList();
  };

  /**
   * 处理订单状态更新（带二次确认）
   */
  const handleStatusUpdate = async (id: string, newStatus: OrderStatus, actionName: string) => {
    try {
      await ElMessageBox.confirm(`确定要执行【${actionName}】操作吗？`, '提示', {
        type: 'warning',
      });
      
      await updateOrderStatusApi(id, newStatus);
      ElMessage.success(`${actionName}成功`);
      fetchOrderList(); // 刷新列表
    } catch (error) {
      // 用户取消操作或请求失败
      if (error !== 'cancel') {
        console.error(`${actionName}失败:`, error);
      }
    }
  };

  // 初始化加载
  onMounted(() => {
    fetchOrderList();
  });

  return {
    loading,
    orderList,
    total,
    query,
    fetchOrderList,
    handleSearch,
    handlePageChange,
    handleStatusUpdate,
  };
}
