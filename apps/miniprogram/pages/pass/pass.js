const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

Page({
  data: { pass: null, validUntilText: "" },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    try {
      const { pass } = await api.get("/visitor-passes/latest");
      this.setData({
        pass,
        validUntilText: new Date(pass.validUntil).toLocaleString()
      });
    } catch (error) {
      this.setData({ pass: null });
    }
  }
});
