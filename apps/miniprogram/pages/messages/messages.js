const { requireLogin } = require("../../utils/auth-page");

const ROLE_MESSAGES = {
  property_admin: [
    { type: "访客", title: "访客待审批提醒", content: "有新的访客申请需要处理。", time: "刚刚" },
    { type: "报修", title: "报修派单提醒", content: "报修工单可在任务页查看。", time: "今日" },
    { type: "巡检", title: "巡检任务提醒", content: "NFC 巡检任务会在这里推送。", time: "今日" }
  ],
  company_staff: [
    { type: "访客", title: "申请状态通知", content: "访客申请审批通过后会收到二维码提醒。", time: "今日" },
    { type: "报修", title: "报修进度通知", content: "报修进度变更会在这里显示。", time: "今日" }
  ],
  company_approver: [
    { type: "访客", title: "访客审批提醒", content: "公司访客申请会在这里提醒审核。", time: "今日" },
    { type: "访客", title: "审批结果通知", content: "审批通过后系统会生成访客二维码。", time: "今日" }
  ],
  receptionist: [
    { type: "访客", title: "今日访客提醒", content: "前台可通过扫码核销确认访客到访。", time: "今日" }
  ],
  guard: [
    { type: "访客", title: "核销任务提醒", content: "保安可处理访客二维码核销。", time: "今日" },
    { type: "巡检", title: "巡检任务提醒", content: "巡检任务下发后会在这里通知。", time: "今日" }
  ],
  maintenance_supervisor: [
    { type: "报修", title: "待派单提醒", content: "新的报修工单会提醒维修主管派单。", time: "今日" }
  ],
  maintenance_worker: [
    { type: "报修", title: "维修任务提醒", content: "主管派单后，维修人员会收到任务通知。", time: "今日" }
  ]
};

Page({
  data: {
    messages: []
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    const effectiveRole =
      user.role === "company_staff" && user.approverCompanies && user.approverCompanies.length
        ? "company_approver"
        : user.role;
    this.setData({
      messages: ROLE_MESSAGES[effectiveRole] || ROLE_MESSAGES.company_staff
    });
  }
});
