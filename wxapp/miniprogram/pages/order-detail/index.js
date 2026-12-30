const { STATUS, toast, getOrder, viewOrder, setOrderStatus, reorder, copyOrder } = require("../../utils/index.js");

const STEPS = ["pending", "accepted", "cooking", "done"];

function progressOf(status) {
  if (status === "cancelled") return [];
  const idx = STEPS.indexOf(status);
  return STEPS.map((s, i) => ({
    label: STATUS[s].label,
    done: i < idx || status === "done",
    current: i === idx && status !== "done",
  }));
}

Page({
  data: {
    order: null,
    steps: [],
    armed: false,
  },

  onLoad(query) {
    this.id = query.id || "";
  },

  onShow() {
    this.load();
  },

  load() {
    const found = getOrder(this.id);
    this.setData({
      order: found ? viewOrder(found) : null,
      steps: found ? progressOf(found.status) : [],
      armed: false,
    });
  },

  /* 取消是破坏性操作，点两次才真取消 */
  cancel() {
    clearTimeout(this.timer);
    if (this.data.armed) {
      this.setData({ armed: false });
      setOrderStatus(this.id, "cancelled");
      toast("订单已取消");
      this.load();
      return;
    }
    this.setData({ armed: true });
    this.timer = setTimeout(() => this.setData({ armed: false }), 3000);
  },

  copy() {
    copyOrder(this.data.order).catch(() => toast("复制失败，请直接截图"));
  },

  reorder() {
    const order = this.data.order;
    if (!order) return;
    const res = reorder(order);
    wx.switchTab({ url: "/pages/menu/index" });
    toast(!res.added ? "这单的菜都已售罄" : res.skipped.length ? "已加入购物车，" + res.skipped.join("、") + " 已售罄" : "已加入购物车");
  },

  back() {
    if (getCurrentPages().length > 1) wx.navigateBack();
    else wx.switchTab({ url: "/pages/menu/index" });
  },

  onUnload() {
    clearTimeout(this.timer);
  },
});
