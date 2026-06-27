Page({
  data: {
    username: '',
    password: '',
    loading: false,
  },
  onUsernameInput(e: any) {
    this.setData({ username: e.detail.value });
  },
  onPasswordInput(e: any) {
    this.setData({ password: e.detail.value });
  },
  async onLogin() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '请输入用户名和密码', icon: 'none' });
      return;
    }
    this.setData({ loading: true });
    try {
      const { authApi } = require('../../utils/request');
      const result = await authApi.login({
        username: this.data.username,
        password: this.data.password,
      });
      wx.setStorageSync('accessToken', result.accessToken);
      wx.setStorageSync('refreshToken', result.refreshToken);
      wx.reLaunch({ url: '/pages/index/index' });
    } catch {
      // 错误已在 request 中处理
    } finally {
      this.setData({ loading: false });
    }
  },
});
