const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

const flowSteps = [
  { index: 1, label: "已提交", active: true },
  { index: 2, label: "待派单", active: true },
  { index: 3, label: "已派单" },
  { index: 4, label: "处理中" },
  { index: 5, label: "完成" }
];

Page({
  data: {
    user: {},
    primaryButtonText: "派单",
    stats: [
      { label: "待派单", value: "0", desc: "待处理工单", iconPath: "/assets/icons/repairManage.png", tone: "warning" },
      { label: "处理中", value: "0", desc: "进行中工单", iconPath: "/assets/icons/repairMine.png", tone: "" },
      { label: "今日完成", value: "0", desc: "已完成工单", iconPath: "/assets/icons/visitorCheckins.png", tone: "success" }
    ],
    orders: [],
    flowSteps
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    this.setData({ user, primaryButtonText: user.role === "maintenance_worker" ? "接单" : "派单" });
    await this.loadOrders();
  },

  async loadOrders() {
    try {
      const { orders } = await api.get("/repair-orders");
      const normalized = orders.map((item) => ({
        ...item,
        requesterName: item.company ? item.company.name : item.requester?.nickname || item.requester?.phone || "-",
        submittedAtText: new Date(item.submittedAt).toLocaleString(),
        priorityText: item.priority === "urgent" ? "紧急" : "普通",
        priorityTone: item.priority === "urgent" ? "danger" : "info"
      }));
      const dispatching = normalized.filter((item) => item.status === "dispatching" || item.status === "submitted").length;
      const progress = normalized.filter((item) => item.status === "assigned" || item.status === "accepted" || item.status === "in_progress").length;
      const completed = normalized.filter((item) => item.status === "completed" || item.status === "confirmed").length;
      this.setData({
        orders: normalized,
        "stats[0].value": `${dispatching}`,
        "stats[1].value": `${progress}`,
        "stats[2].value": `${completed}`
      });
    } catch (error) {
      wx.showToast({ title: "工单加载失败", icon: "none" });
    }
  }
});
