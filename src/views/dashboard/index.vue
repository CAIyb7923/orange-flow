<template>
    <div class="dashboard-container">
        <el-row :gutter="20" class="stats-row">
            <el-col :span="8">
                <el-card shadow="hover">
                    <el-statistic
                        title="今日销售额"
                        :value="stats.todaySales"
                        prefix="￥"
                    />
                </el-card>
            </el-col>
            <el-col :span="8">
                <el-card shadow="hover">
                    <el-statistic
                        title="待发货订单"
                        :value="stats.pendingOrders"
                    />
                </el-card>
            </el-col>
            <el-col :span="8">
                <el-card shadow="hover">
                    <el-statistic
                        title="库存预警商品"
                        :value="stats.lowStockCount"
                        value-style="color:#f56c6c"
                    />
                </el-card>
            </el-col>
        </el-row>

        <!-- 图表区域 -->
        <el-card class="chart-card" shadow="never">
            <div ref="chartRef" style="width: 100%; height: 400px;"></div>
        </el-card>
    </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts';
import { ElCard, ElCol, ElRow, ElStatistic } from 'element-plus';
import { onMounted, onUnmounted, ref } from 'vue';

// 统计数据
const stats = ref({
    todaySales: 0,
    pendingOrders: 0,
    lowStockCount: 0,
});

// 图表实例
const chartRef = ref<HTMLElement | null>(null);
let myChart: echarts.ECharts | null = null;

// 模拟获取统计数据(实际应从API获取)
const fetchStats = async () => {
    stats.value = {
        todaySales: 12580.5,
        pendingOrders: 24,
        lowStockCount: 3,
    };
};

// 初始化图表
const initChart = () => {
    if (!chartRef.value) {
        return;
    }

    myChart = echarts.init(chartRef.value);

    const option = {
        title: {
            text: '近7日销售趋势',
        },
        tooltip: {
            trigger: 'axis',
        },
        xAxis: {
            type: 'category',
            data: [
                '周一',
                '周二',
                '周三',
                '周四',
                '周五',
                '周六',
                '周日',
            ],
        },
        yAxis: {
            type: 'value',
        },
        series: [
            {
                data: [120, 200, 150, 80, 70, 110, 130],
                type: 'line',
                smooth: true,
                itemStyle: {
                    color: '#409eff',
                },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(
                        0,
                        0,
                        0,
                        1,
                        [
                            {
                                offset: 0,
                                color: 'rgba(64, 158, 255, .3)',
                            },
                            {
                                offset: 1,
                                color: 'rgba(64, 158, 255, .1)',
                            },
                        ],
                    ),
                },
            },
        ],
    };

    myChart.setOption(option);
};

// 窗口大小变化时，重绘图表
const handleResize = () => myChart?.resize();

onMounted(() => {
    fetchStats();
    initChart();

    window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
    window.removeEventListener('resize', handleResize);
    myChart?.dispose();
});
</script>

<style scoped lang="scss">
.dashboard-container {
    padding: 20px;

    .stats-row {
        margin-bottom: 20px;

        .el-card {
            text-align: center;
        }
    }

    .chart-card {
        height: 450px;
    }
}
</style>