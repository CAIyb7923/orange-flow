import Layout from '@/layout/index.vue';
import { useUserStore } from '@/stores/user';
import type { RouteRecordRaw } from 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';

// 常量路由（无需权限）
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { hidden: true },
  },
  {
    path: '/404',
    component: () => import('@/views/error/404.vue'),
    meta: { hidden: true },
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '数据看板', icon: 'Dashboard' },
      },
    ],
  },
];

// 异步路由（需要权限）
export const asyncRoutes: RouteRecordRaw[] = [
  {
    path: '/order',
    component: Layout,
    redirect: '/order/list',
    meta: { title: '订单管理', icon: 'List' },
    children: [
      {
        path: 'list',
        name: 'OrderList',
        component: () => import('@/views/order/List.vue'),
        meta: { title: '订单列表', roles: ['admin', 'operator'] }, // 只有 admin 和 operator 能看
      },
    ],
  },
  {
    path: '/product',
    component: Layout,
    redirect: '/product/list',
    meta: { title: '商品管理', icon: 'Goods' },
    children: [
      {
        path: 'list',
        name: 'ProductList',
        component: () => import('@/views/product/List.vue'),
        meta: { title: '商品列表', roles: ['admin'] }, // 只有 admin 能看
      },
    ],
  },
  // 404 兜底路由，必须放在最后
  { path: '/:pathMatch(.*)*', redirect: '/404', meta: { hidden: true } },
];

const router = createRouter({
    history: createWebHistory(),
    routes: constantRoutes,
    scrollBehavior: () => {
        return {
            top: 0,
        };
    },
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();
  const token = userStore.token;

  if (token) {
    if (to.path === '/login') {
      // 已登录，重定向到首页
      next({ path: '/' });
    } else {
      // 已登录，检查是否已获取用户信息
      if (userStore.userInfo) {
        next();
      } else {
        try {
          // 获取用户信息
          const userInfo = await userStore.fetchUserInfo();
          
          // 根据角色过滤异步路由
          const accessedRoutes = filterAsyncRoutes(asyncRoutes, userInfo.roles);
          
          // 动态添加路由
          accessedRoutes.forEach((route) => {
            router.addRoute(route);
          });
          
          // 确保 addRoute 完成后再跳转
          next({ ...to, replace: true });
        } catch (error) {
          // 获取用户信息失败，登出并跳转登录页
          await userStore.logout();
          next(`/login?redirect=${to.path}`);
        }
      }
    }
  } else {
    // 未登录
    if (to.path === '/login') {
      next();
    } else {
      next(`/login?redirect=${to.path}`);
    }
  }
});

// 路由过滤函数
function filterAsyncRoutes(routes: RouteRecordRaw[], roles: string[]) {
  const res: RouteRecordRaw[] = [];

  routes.forEach((route) => {
    const tmp = { ...route };
    
    // 如果路由有 meta.roles，则检查用户角色是否包含
    if (tmp.meta && tmp.meta.roles) {
      if (hasPermission(roles, tmp.meta.roles as string[])) {
        res.push(tmp);
      }
    } else {
      // 没有设置 roles 的路由，默认允许
      res.push(tmp);
    }
  });

  return res;
}

function hasPermission(userRoles: string[], routeRoles: string[]) {
  return userRoles.some((role) => routeRoles.includes(role));
}

// 6. 重置路由（用于登出时）
export function resetRouter() {
  // 注意：Vue Router 4 没有 matcher 属性，需要通过移除路由来实现
  // 这里简单处理：重新加载页面或手动移除动态添加的路由
  // 实际项目中，通常使用 location.reload() 或维护一个动态路由名称列表
  window.location.reload(); 
}

export default router;
