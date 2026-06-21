Component({
  data: {
    visible: false,
    loading: false
  },

  methods: {
    open() {
      this.setData({ visible: true });
    },

    close() {
      if (this.data.loading) return;
      this.setData({ visible: false });
    },

    noop() {},

    async onGetPhoneNumber(event) {
      if (event.detail.errMsg && !event.detail.errMsg.includes("ok")) {
        wx.showToast({ title: "需要授权手机号后继续", icon: "none" });
        return;
      }
      await this.login(event.detail || {});
    },

    async onDevLogin() {
      await this.login({});
    },

    async login(detail) {
      this.setData({ loading: true });
      try {
        await getApp().loginWithPhone(detail);
        this.setData({ visible: false });
        wx.showToast({ title: "登录成功", icon: "success" });
        this.refreshCurrentPage();
      } catch (error) {
        wx.showToast({ title: "登录失败，请稍后重试", icon: "none" });
      } finally {
        this.setData({ loading: false });
      }
    },

    refreshCurrentPage() {
      const pages = getCurrentPages();
      const page = pages[pages.length - 1];
      if (!page) return;

      if (typeof page.reloadAfterLogin === "function") {
        page.reloadAfterLogin();
        return;
      }

      if (typeof page.onShow === "function") {
        page.onShow();
        return;
      }

      if (typeof page.onLoad === "function") {
        page.onLoad(page.options || {});
      }
    }
  }
});
