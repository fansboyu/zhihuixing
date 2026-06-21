const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

Page({
  data: { checkins: [] },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    const { checkins } = await api.get("/visitor-checkins");
    this.setData({
      checkins: checkins.map((item) => ({
        ...item,
        checkedAtText: new Date(item.checkedAt).toLocaleString()
      }))
    });
  }
});
