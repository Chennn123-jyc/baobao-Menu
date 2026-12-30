const { toast, getOrders, viewOrder, isActive, reorder, setOrderStatus } = require("../../utils/index.js");

function toView(o) {
  return Object.assign(viewOrder(o), { thumbs: (o.items || []).slice(0, 4).map((it) => it.img) });
}

Page({
  data: {
    tab: "active",
    list: [],
    activeCount: 0,
    pastCount: 0,
    armedId: "",
  },

  onShow() {
    this.load();
  },

  load() {
    const orders = getOrders().map(toView);
    const active = orders.filter(isActive);
    this.all = orders;
    this.setData({ activeCount: active.length, pastCount: orders.length - active.length });
    this.show(this.data.tab);
    if (active.length) wx.setTabBarBadge({ index: 1, text: String(active.length) });
    else wx.removeTabBarBadge({ index: 1 });
  },

  show(tab) {
    const list = (this.all || []).filter((o) => (tab === "active" ? isActive(o) : !isActive(o)));
    this.setData({ tab: tab, list: list });
  },

  pickTab(e) {
    this.show(e.currentTarget.dataset.tab);
  },

  openOrder(e) {
    wx.navigateTo({ url: "/pages/order-detail/index?id=" + e.currentTarget.dataset.id });
  },

  /* 取消是破坏性操作，点两次才真取消 */
  cancel(e) {
    const id = e.currentTarget.dataset.id;
    clearTimeout(this.timer);
    if (this.data.armedId === id) {
      this.setData({ armedId: "" });
      setOrderStatus(id, "cancelled");
      toast("订单已取消");
      this.load();
      return;
    }
    this.setData({ armedId: id });
    this.timer = setTimeout(() => this.setData({ armedId: "" }), 3000);
  },

  reorder(e) {
    const order = (this.all || []).find((o) => o._id === e.currentTarget.dataset.id);
    if (!order) return;
    const res = reorder(order);
    wx.switchTab({ url: "/pages/menu/index" });
    toast(!res.added ? "这单的菜都已售罄" : res.skipped.length ? "已加入购物车，" + res.skipped.join("、") + " 已售罄" : "已加入购物车");
  },

  goMenu() {
    wx.switchTab({ url: "/pages/menu/index" });
  },

  onUnload() {
    clearTimeout(this.timer);
  },
});
