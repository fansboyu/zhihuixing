const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

Page({
  data: { applications: [] },

  async onShow() {
    await this.load();
  },

  async load() {
    const user = await requireLogin(this);
    if (!user) return;
    const { applications } = await api.get("/visitor-applications/pending");
    this.setData({
      applications: applications.map((item) => ({
        ...item,
        applyTimeText: new Date(item.createdAt).toLocaleString(),
        visitStartTimeText: new Date(item.visitStartTime).toLocaleString(),
        visitEndTimeText: new Date(item.visitEndTime).toLocaleString()
      }))
    });
  },

  async approve(event) {
    const id = event.currentTarget.dataset.id;
    await api.post(`/visitor-applications/${id}/approve`, {});
    wx.showToast({ title: "已通过", icon: "success" });
    await this.load();
  },

  reject(event) {
    const id = event.currentTarget.dataset.id;
    wx.showModal({
      title: "拒绝申请",
      editable: true,
      placeholderText: "请输入拒绝原因",
      success: async (res) => {
        if (!res.confirm) return;
        await api.post(`/visitor-applications/${id}/reject`, { reason: res.content || "不符合访问要求" });
        wx.showToast({ title: "已拒绝", icon: "success" });
        await this.load();
      }
    });
  },

  goScan() {
    wx.navigateTo({ url: "/pages/scan/scan" });
  }
});
