const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

function extractToken(text) {
  const match = String(text).match(/[?&]token=([^&]+)/);
  return match ? decodeURIComponent(match[1]) : text;
}

Page({
  data: { token: "", result: null },

  async onLoad() {
    await requireLogin(this);
  },

  async reloadAfterLogin() {
    await requireLogin(this);
  },

  onTokenInput(event) {
    this.setData({ token: event.detail.value });
  },

  scan() {
    wx.scanCode({
      success: async (res) => {
        await this.checkin(extractToken(res.result));
      }
    });
  },

  async submitToken() {
    await this.checkin(extractToken(this.data.token));
  },

  async checkin(token) {
    const result = await api.post("/visitor-checkins/scan", { token, location: "前台" });
    this.setData({ result });
    wx.showToast({ title: "核销成功", icon: "success" });
  }
});
