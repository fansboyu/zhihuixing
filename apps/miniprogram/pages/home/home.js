const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");
const { getActions, getEffectiveRole, getRoleConfig } = require("../../utils/role-config");

const roleNameMap = {
  property_admin: "物业管理员",
  company_staff: "企业员工",
  company_approver: "公司审核人",
  receptionist: "前台",
  guard: "保安",
  maintenance_supervisor: "维修主管",
  maintenance_worker: "维修人员"
};

const todoIconMap = {
  visitorPending: "/assets/icons/visitorPending.png",
  repairDispatching: "/assets/icons/repairManage.png",
  patrolTasks: "/assets/icons/patrolTasks.png",
  exceptions: "/assets/icons/stats.png",
  myVisitors: "/assets/icons/visitorRecords.png",
  myRepairs: "/assets/icons/repairCreate.png",
  visitorToday: "/assets/icons/visitorCheckins.png",
  visitorCheckedIn: "/assets/icons/visitorScan.png",
  patrolExceptions: "/assets/icons/patrolScan.png",
  repairInProgress: "/assets/icons/repairMine.png",
  repairTimeout: "/assets/icons/stats.png",
  repairAssigned: "/assets/icons/repairMine.png"
};

Page({
  data: {
    user: {},
    roleName: "",
    config: {},
    todayText: "",
    actions: [],
    todoCards: [],
    overview: [
      { label: "今日访客", value: "18人", trend: "较昨日 +20%", tone: "" },
      { label: "今日报修", value: "5单", trend: "较昨日 -10%", tone: "warning" },
      { label: "巡检完成率", value: "92%", trend: "较昨日 +8%", tone: "success" }
    ],
    activities: [
      {
        title: "张三的访客申请已通过",
        desc: "5号楼7层　2026-06-20 10:15",
        iconPath: "/assets/icons/visitorApply.png"
      },
      {
        title: "5号楼4层灯泡报修已派单",
        desc: "工单号：R20250620001　09:40",
        iconPath: "/assets/icons/repairCreate.png"
      },
      {
        title: "消防通道巡检发现异常",
        desc: "巡检点：消防通道　09:20",
        iconPath: "/assets/icons/patrolScan.png"
      }
    ]
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    const effectiveRole = getEffectiveRole(user);
    const config = getRoleConfig(effectiveRole);
    const todoCards = await this.buildTodoCards(config.todoCards);
    this.setData({
      user,
      config,
      roleName: roleNameMap[effectiveRole] || effectiveRole,
      todayText: this.formatToday(),
      actions: getActions(config.actions),
      todoCards
    });
  },

  formatToday() {
    const now = new Date();
    const weeks = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    return `${now.getMonth() + 1}月${now.getDate()}日 ${weeks[now.getDay()]}`;
  },

  async buildTodoCards(cards) {
    const nextCards = cards.map((card, index) => ({
      ...card,
      iconPath: todoIconMap[card.key],
      tone: index === 1 ? "warning" : index === 2 ? "success" : index === 3 ? "danger" : ""
    }));
    try {
      const { applications } = await api.get("/visitor-applications/pending");
      const count = applications.length;
      nextCards.forEach((card) => {
        if (card.key === "visitorPending") card.value = `${count}`;
      });
    } catch (error) {
      // Users without approval permission can ignore this count.
    }
    return nextCards;
  },

  goTasks() {
    wx.switchTab({ url: "/pages/tasks/tasks" });
  },

  onActionTap(event) {
    const action = this.data.actions.find((item) => item.key === event.currentTarget.dataset.key);
    if (!action) return;
    if (action.disabled) {
      wx.showToast({ title: "统计报表暂未开放", icon: "none" });
      return;
    }
    wx.navigateTo({ url: action.url });
  }
});
