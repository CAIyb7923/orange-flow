import ElementPlus from 'element-plus';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import { permission } from './directives/permission.ts';
import { preventRepeat } from './directives/preventRepeat.ts';
import router from './router/index.ts';

import 'element-plus/dist/index.css';
import './style.css';

const app = createApp(App);

// 全局错误处理
app.config.errorHandler = (err, instance, info) => {
    console.log('全局错误：', err);
    console.log('组件实例：', instance);
    console.log('错误信息：', info);

    // 可以上报到监控平台(如Sentry)
    // reportError(err, info);
};

// 未捕获的Promise错误
window.addEventListener('unhandledrejection', (event) => {
    console.error('未捕获的Promise错误：', event.reason);
});

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

app.directive('permission', permission);
app.directive('preventRepeat', preventRepeat);

app.mount('#app');
