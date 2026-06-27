const BASE_URL = 'https://api.wudong.com/api/admin';

function request<T = any>(options: WechatMiniprogram.RequestOption): Promise<T> {
  const token = wx.getStorageSync('accessToken');
  return new Promise((resolve, reject) => {
    wx.request({
      ...options,
      url: BASE_URL + options.url,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header,
      },
      success(res: any) {
        const data = res.data;
        if (data.code === 0) {
          resolve(data.data);
        } else if (data.code === 401) {
          wx.removeStorageSync('accessToken');
          wx.removeStorageSync('refreshToken');
          wx.reLaunch({ url: '/pages/login/login' });
          reject(data);
        } else {
          wx.showToast({ title: data.message || '请求失败', icon: 'none' });
          reject(data);
        }
      },
      fail(err) {
        wx.showToast({ title: '网络错误', icon: 'none' });
        reject(err);
      },
    });
  });
}

export const authApi = {
  login: (data: { username: string; password: string }) =>
    request({ url: '/auth/login', method: 'POST', data }),
  profile: () => request({ url: '/auth/profile', method: 'GET' }),
};
