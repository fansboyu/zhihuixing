const { apiBaseUrl } = require("../config");

function request(method, path, data, auth = true) {
  return new Promise((resolve, reject) => {
    const header = { "content-type": "application/json" };
    const token = wx.getStorageSync("token");
    if (auth && token) header.Authorization = `Bearer ${token}`;

    wx.request({
      url: `${apiBaseUrl}${path}`,
      method,
      data,
      header,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }

        if (res.statusCode === 401) {
          wx.removeStorageSync("token");
          getApp().globalData.user = null;
        }

        const message = res.data && res.data.message ? res.data.message : "请求失败";
        if (res.statusCode !== 401) {
          wx.showToast({ title: message, icon: "none" });
        }
        reject(new Error(message));
      },
      fail: (error) => {
        wx.showToast({ title: "网络连接失败", icon: "none" });
        reject(error);
      }
    });
  });
}

module.exports = {
  api: {
    get: (path, data) => request("GET", path, data),
    post: (path, data, auth) => request("POST", path, data, auth),
    patch: (path, data) => request("PATCH", path, data)
  }
};
