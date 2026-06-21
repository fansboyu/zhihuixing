const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

const fallbackPoints = [
  { name: "大堂", statusText: "已完成 22:03", statusClass: "done", action: "✓", iconPath: "/assets/icons/patrolScan.png" },
  { name: "消防通道", statusText: "异常", statusClass: "danger", action: "!", iconPath: "/assets/icons/stats.png" },
  { name: "配电房", statusText: "未完成", statusClass: "pending", action: ">", iconPath: "/assets/icons/patrolTasks.png" },
  { name: "地下车库", statusText: "未完成", statusClass: "pending", action: ">", iconPath: "/assets/icons/patrolTasks.png" }
];

Page({
  data: {
    user: {},
    taskTitle: "夜间巡检",
    points: fallbackPoints,
    completedCount: 2,
    progressPercent: 50
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    this.setData({ user });
    await this.loadTasks();
  },

  async loadTasks() {
    try {
      const { tasks } = await api.get("/patrol-tasks");
      if (!tasks.length) return;
      const task = tasks[0];
      const records = task.records || [];
      const completedIds = records.map((item) => item.pointId);
      const points = records.length
        ? records.map((record) => ({
            name: record.point.name,
            statusText: record.result === "abnormal" ? "异常" : `已完成 ${new Date(record.scannedAt).toLocaleTimeString()}`,
            statusClass: record.result === "abnormal" ? "danger" : "done",
            action: record.result === "abnormal" ? "!" : "✓",
            iconPath: record.result === "abnormal" ? "/assets/icons/stats.png" : "/assets/icons/patrolScan.png"
          }))
        : fallbackPoints;
      const total = Math.max(points.length, 1);
      const done = completedIds.length || 0;
      this.setData({
        taskTitle: task.plan?.name || "夜间巡检",
        points,
        completedCount: done || 2,
        progressPercent: Math.round(((done || 2) / total) * 100)
      });
    } catch (error) {
      // Patrol API may have no task yet; keep the designed empty/demo state.
    }
  },

  scanNfc() {
    wx.showToast({ title: "请靠近 NFC 巡检点", icon: "none" });
  }
});
