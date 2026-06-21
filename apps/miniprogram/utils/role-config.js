const ACTIONS = {
  visitorApply: {
    title: "访客申请",
    desc: "邀请访客来访",
    icon: "VA",
    url: "/pages/apply/apply"
  },
  visitorRecords: {
    title: "访客记录",
    desc: "查看申请与到访状态",
    icon: "VR",
    url: "/pages/records/records"
  },
  visitorPending: {
    title: "访客审批",
    desc: "处理公司访客申请",
    icon: "AP",
    url: "/pages/pending/pending"
  },
  visitorPass: {
    title: "访客二维码",
    desc: "展示最新通行二维码",
    icon: "QR",
    url: "/pages/pass/pass"
  },
  visitorScan: {
    title: "扫码核销",
    desc: "前台或保安确认到访",
    icon: "SC",
    url: "/pages/scan/scan"
  },
  visitorCheckins: {
    title: "核销记录",
    desc: "查看已到访访客",
    icon: "CI",
    url: "/pages/checkins/checkins"
  },
  repairCreate: {
    title: "提交报修",
    desc: "灯泡、水电、空调等问题",
    icon: "RO",
    url: "/pages/repair/repair"
  },
  repairManage: {
    title: "报修工单",
    desc: "待派单与处理中工单",
    icon: "RM",
    url: "/pages/repair/repair"
  },
  repairMine: {
    title: "我的工单",
    desc: "查看和处理维修任务",
    icon: "MW",
    url: "/pages/repair/repair"
  },
  patrolTasks: {
    title: "巡检任务",
    desc: "查看今日巡检安排",
    icon: "PT",
    url: "/pages/patrol/patrol"
  },
  patrolScan: {
    title: "NFC 打卡",
    desc: "按路线完成巡检",
    icon: "NF",
    url: "/pages/patrol/patrol"
  },
  stats: {
    title: "统计报表",
    desc: "访客、报修、巡检概览",
    icon: "ST",
    disabled: true
  }
};

const ROLE_CONFIG = {
  property_admin: {
    title: "物业工作台",
    subtitle: "丽宝广场办公楼 · 物业管理员",
    todoCards: [
      { key: "visitorPending", label: "访客待审", value: "待处理" },
      { key: "repairDispatching", label: "报修待派", value: "2" },
      { key: "patrolTasks", label: "巡检任务", value: "1" },
      { key: "exceptions", label: "异常", value: "0" }
    ],
    actions: ["visitorPending", "visitorScan", "repairManage", "patrolTasks", "visitorRecords", "stats"]
  },
  company_staff: {
    title: "企业服务",
    subtitle: "访客申请、记录与报修",
    todoCards: [
      { key: "myVisitors", label: "我的访客", value: "查看" },
      { key: "myRepairs", label: "我的报修", value: "查看" }
    ],
    actions: ["visitorApply", "visitorRecords", "visitorPass", "repairCreate"]
  },
  company_approver: {
    title: "审批工作台",
    subtitle: "公司访客审批与记录查看",
    todoCards: [
      { key: "visitorPending", label: "访客待审", value: "待处理" },
      { key: "visitorToday", label: "今日到访", value: "查看" },
      { key: "myVisitors", label: "我的访客", value: "记录" },
      { key: "myRepairs", label: "我的报修", value: "查看" }
    ],
    actions: ["visitorPending", "visitorApply", "visitorRecords", "visitorPass", "repairCreate"]
  },
  receptionist: {
    title: "前台工作台",
    subtitle: "访客到访确认与核销",
    todoCards: [
      { key: "visitorToday", label: "今日访客", value: "查看" },
      { key: "visitorCheckedIn", label: "今日核销", value: "记录" }
    ],
    actions: ["visitorScan", "visitorCheckins", "visitorRecords"]
  },
  guard: {
    title: "保安工作台",
    subtitle: "访客核销与智慧巡检",
    todoCards: [
      { key: "visitorToday", label: "待核销", value: "访客" },
      { key: "patrolTasks", label: "巡检任务", value: "1" },
      { key: "patrolExceptions", label: "巡检异常", value: "0" }
    ],
    actions: ["visitorScan", "visitorCheckins", "patrolTasks", "patrolScan"]
  },
  maintenance_supervisor: {
    title: "维修主管工作台",
    subtitle: "报修派单与进度跟踪",
    todoCards: [
      { key: "repairDispatching", label: "待派单", value: "2" },
      { key: "repairInProgress", label: "处理中", value: "4" },
      { key: "repairTimeout", label: "超时工单", value: "0" }
    ],
    actions: ["repairManage", "stats"]
  },
  maintenance_worker: {
    title: "维修工作台",
    subtitle: "接单、处理与完成工单",
    todoCards: [
      { key: "repairAssigned", label: "待接单", value: "2" },
      { key: "repairInProgress", label: "处理中", value: "1" }
    ],
    actions: ["repairMine"]
  }
};

function getRoleConfig(role) {
  return ROLE_CONFIG[role] || ROLE_CONFIG.company_staff;
}

function getEffectiveRole(user) {
  if (user && user.role === "company_staff" && user.approverCompanies && user.approverCompanies.length) {
    return "company_approver";
  }
  return user ? user.role : "company_staff";
}

function getActions(keys) {
  return keys
    .map((key) => ({ key, iconPath: `/assets/icons/${key}.png`, ...ACTIONS[key] }))
    .filter((item) => item.title);
}

module.exports = {
  ACTIONS,
  ROLE_CONFIG,
  getEffectiveRole,
  getRoleConfig,
  getActions
};
