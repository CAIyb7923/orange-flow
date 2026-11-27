// mock/user.ts
export default [
  {
    url: '/api/login',
    method: 'post',
    response: ({ body }) => {
      // 简单校验账号密码
      if (body.username === 'admin' && body.password === '123456') {
        return {
          code: 200,
          data: { token: 'fake-jwt-token-123456' },
          message: '登录成功'
        }
      }
      return { code: 401, message: '账号或密码错误' }
    }
  }
];
