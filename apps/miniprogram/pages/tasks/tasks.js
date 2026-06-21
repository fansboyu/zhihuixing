const { getActions, getEffectiveRole, getRoleConfig } = require("../../utils/role-config");
const { requireLogin } = require("../../utils/auth-page");

const ROLE_TASK_ACTIONS = {
  property_admin: ["visitorPending", "visitorScan", "visitorRecords", "repairManage", "patrolTasks"],
  company_staff: ["visitorApply", "visitorRecords", "visitorPass", "repairCreate"],
  company_approver: ["visitorPending", "visitorApply", "visitorRecords", "visitorPass", "repairCreate"],
  receptionist: ["visitorScan", "visitorCheckins", "visitorRecords"],
  guard: ["visitorScan", "visitorCheckins", "patrolTasks", "patrolScan"],
  maintenance_supervisor: ["repairManage", "stats"],
  maintenance_worker: ["repairMine"]
};

const ROLE_TIPS = {
  property_admin: ["访客审批和核销已可用。", "报修工单和智慧巡检已接入第一版 UI。"],
  company_staff: ["可提交访客申请，并查看自己的访客记录。", "如果该账号是公司审批人，可在首页进入访客审批。"],
  company_approver: ["可处理本公司访客审批。", "审批通过后系统会生成访客二维码。"],
  receptionist: ["前台主要处理访客扫码核销和今日访客确认。"],
  guard: ["保安当前可核销访客，并查看巡检任务 UI。"],
  maintenance_supervisor: ["维修主管可查看报修工单 UI。"],
  maintenance_worker: ["维修人员可查看自己的工单 UI。"]
};

Page({
  data: {
    user: {},
    config: {},
    primaryActions: [],
    tips: []
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    const effectiveRole = getEffectiveRole(user);
    const config = getRoleConfig(effectiveRole);
    const keys = ROLE_TASK_ACTIONS[effectiveRole] || ROLE_TASK_ACTIONS.company_staff;
    const tips = (ROLE_TIPS[effectiveRole] || ROLE_TIPS.company_staff).map((text) => ({ text }));
    this.setData({
      user,
      config,
      primaryActions: getActions(keys),
      tips
    });
  },

  onActionTap(event) {
    const action = this.data.primaryActions.find((item) => item.key === event.currentTarget.dataset.key);
    if (!action) return;
    if (action.disabled) {
      wx.showToast({ title: "该页面暂未开放", icon: "none" });
      return;
    }
    wx.navigateTo({ url: action.url });
  }
});
