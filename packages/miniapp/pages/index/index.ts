Page({
  data: {
    pendingItems: [
      { key: 'merchant-review', label: '商家入驻审核', count: 0, url: '' },
      { key: 'content-review', label: '内容审核', count: 0, url: '' },
      { key: 'report', label: '举报处理', count: 0, url: '' },
    ],
  },
  onShow() {
    this.loadPendingCounts();
  },
  async loadPendingCounts() {
    // Phase 1 仅展示框架，数据待 Phase 2 对接
  },
  goToPage(e: any) {
    const url = e.currentTarget.dataset.url;
    if (url) wx.navigateTo({ url });
  },
  onLogout() {
    wx.removeStorageSync('accessToken');
    wx.removeStorageSync('refreshToken');
    wx.reLaunch({ url: '/pages/login/login' });
  },
});
