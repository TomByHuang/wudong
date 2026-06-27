App({
  globalData: {
    accessToken: '',
    refreshToken: '',
    userInfo: null,
  },
  onLaunch() {
    // 检查是否有登录态
    const token = wx.getStorageSync('accessToken');
    if (token) {
      this.globalData.accessToken = token;
    }
  },
});
