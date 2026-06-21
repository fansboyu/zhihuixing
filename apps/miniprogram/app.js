const { api } = require("./utils/request");

const DEFAULT_DEV_PROFILE = {
  phone: "18550108288",
  nickname: "Property Admin",
  role: "property_admin",
  propertyId: "11111111-1111-1111-1111-111111111111"
};

App({
  globalData: {
    user: null,
    loginPromise: null
  },

  async ensureLogin(options = {}) {
    const { silent = false } = options;
    const token = wx.getStorageSync("token");

    if (!token) {
      this.globalData.user = null;
      return silent ? null : Promise.reject(new Error("LOGIN_REQUIRED"));
    }

    try {
      const { user } = await api.get("/auth/me");
      this.globalData.user = user;
      return user;
    } catch (error) {
      wx.removeStorageSync("token");
      this.globalData.user = null;
      return silent ? null : Promise.reject(error);
    }
  },

  async loginWithPhone(detail = {}) {
    if (this.globalData.loginPromise) return this.globalData.loginPromise;

    this.globalData.loginPromise = this.doLoginWithPhone(detail)
      .finally(() => {
        this.globalData.loginPromise = null;
      });

    return this.globalData.loginPromise;
  },

  async doLoginWithPhone(detail) {
    const profile = wx.getStorageSync("devProfile") || DEFAULT_DEV_PROFILE;
    const loginCode = await this.getWechatLoginCode();

    // The current backend keeps a dev-login endpoint for local development.
    // Later this can be replaced by a WeChat phone-code endpoint using detail.code.
    const { token, user } = await api.post("/auth/dev-login", {
      ...profile,
      loginCode,
      phoneCode: detail.code || "",
      encryptedData: detail.encryptedData || "",
      iv: detail.iv || ""
    }, false);

    wx.setStorageSync("token", token);
    this.globalData.user = user;
    return user;
  },

  getWechatLoginCode() {
    return new Promise((resolve) => {
      wx.login({
        success: (res) => resolve(res.code || ""),
        fail: () => resolve("")
      });
    });
  },

  async switchDevProfile(profile) {
    wx.setStorageSync("devProfile", profile);
    wx.removeStorageSync("token");
    const { token, user } = await api.post("/auth/dev-login", profile, false);
    wx.setStorageSync("token", token);
    this.globalData.user = user;
    return user;
  },

  logout() {
    wx.removeStorageSync("token");
    this.globalData.user = null;
  }
});
