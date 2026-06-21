const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

const statusMap = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
  cancelled: "已取消",
  expired: "已过期",
  checked_in: "已到访"
};

Page({
  data: { applications: [] },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    const { applications } = await api.get("/visitor-applications");
    this.setData({
      applications: applications.map((item) => ({
        ...item,
        statusText: statusMap[item.status] || item.status,
        visitStartTimeText: new Date(item.visitStartTime).toLocaleString()
      }))
    });
  }
});
