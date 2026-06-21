const { requireLogin } = require("../../utils/auth-page");

const profiles = {
  admin: {
    phone: "18550108288",
    nickname: "物业管理员",
    role: "property_admin",
    propertyId: "11111111-1111-1111-1111-111111111111"
  },
  companyStaff: {
    phone: "13022182079",
    nickname: "企业员工",
    role: "company_staff",
    propertyId: "11111111-1111-1111-1111-111111111111",
    companyId: "22222222-2222-2222-2222-222222222222"
  },
  approverA: {
    phone: "13022182078",
    nickname: "公司审核人",
    role: "company_staff",
    propertyId: "11111111-1111-1111-1111-111111111111",
    companyId: "22222222-2222-2222-2222-222222222222"
  },
  receptionist: {
    phone: "13900000004",
    nickname: "前台",
    role: "receptionist",
    propertyId: "11111111-1111-1111-1111-111111111111"
  },
  guard: {
    phone: "13900000001",
    nickname: "保安",
    role: "guard",
    propertyId: "11111111-1111-1111-1111-111111111111"
  },
  repairSupervisor: {
    phone: "13900000002",
    nickname: "维修主管",
    role: "maintenance_supervisor",
    propertyId: "11111111-1111-1111-1111-111111111111"
  },
  repairWorker: {
    phone: "13900000003",
    nickname: "维修人员",
    role: "maintenance_worker",
    propertyId: "11111111-1111-1111-1111-111111111111"
  }
};

const roleText = {
  property_admin: "物业管理员",
  company_staff: "企业员工/审核人",
  receptionist: "前台",
  guard: "保安",
  maintenance_supervisor: "维修主管",
  maintenance_worker: "维修人员"
};

Page({
  data: {
    user: {},
    roleName: "",
    profileButtons: [
      { key: "admin", name: "物业管理员" },
      { key: "companyStaff", name: "企业员工" },
      { key: "approverA", name: "公司审核人" },
      { key: "receptionist", name: "前台" },
      { key: "guard", name: "保安" },
      { key: "repairSupervisor", name: "维修主管" },
      { key: "repairWorker", name: "维修人员" }
    ]
  },

  async onShow() {
    const user = await requireLogin(this);
    if (!user) return;
    this.setData({ user, roleName: roleText[user.role] || user.role });
  },

  async switchProfile(event) {
    const profile = profiles[event.currentTarget.dataset.profile];
    const user = await getApp().switchDevProfile(profile);
    this.setData({ user, roleName: roleText[user.role] || user.role });
    wx.showToast({ title: "已切换", icon: "success" });
  }
});
