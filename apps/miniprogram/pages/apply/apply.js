const { api } = require("../../utils/request");
const { requireLogin } = require("../../utils/auth-page");

function defaultTime(hour) {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

Page({
  data: {
    companies: [],
    visitAreas: [],
    selectedCompany: {},
    selectedArea: {},
    submitting: false,
    form: {
      visitorName: "",
      visitorPhone: "",
      visitorCompanyName: "",
      hostName: "",
      visitPlaceText: "",
      visitStartTime: defaultTime(9),
      visitEndTime: defaultTime(12),
      visitReason: ""
    }
  },

  async onLoad() {
    await this.loadOptions();
  },

  async reloadAfterLogin() {
    await this.loadOptions();
  },

  async loadOptions() {
    const user = await requireLogin(this);
    if (!user) return;
    const [{ companies }, { visitAreas }] = await Promise.all([api.get("/companies"), api.get("/visit-areas")]);
    this.setData({ companies, visitAreas });
  },

  onInput(event) {
    const key = event.currentTarget.dataset.key;
    this.setData({ [`form.${key}`]: event.detail.value });
  },

  onCompanyChange(event) {
    const selectedCompany = this.data.companies[Number(event.detail.value)];
    this.setData({ selectedCompany });
  },

  onAreaChange(event) {
    const selectedArea = this.data.visitAreas[Number(event.detail.value)];
    this.setData({
      selectedArea,
      "form.visitPlaceText": selectedArea.name
    });
  },

  async submit() {
    if (!this.data.selectedCompany.id) {
      wx.showToast({ title: "请选择被访公司", icon: "none" });
      return;
    }
    this.setData({ submitting: true });
    try {
      await api.post("/visitor-applications", {
        ...this.data.form,
        hostCompanyId: this.data.selectedCompany.id,
        visitAreaId: this.data.selectedArea.id
      });
      wx.showToast({ title: "已提交", icon: "success" });
      wx.navigateBack();
    } finally {
      this.setData({ submitting: false });
    }
  }
});
