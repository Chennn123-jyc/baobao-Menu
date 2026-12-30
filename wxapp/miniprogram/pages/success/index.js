const { SHOP, getOrders, getOrder, viewOrder, isActive, copyOrder, toast } = require("../../utils/index.js");

Page({
  data: {
    shop: SHOP,
    order: null,
  },

  onLoad(query) {
    const found = getOrder(query.id || "");
    this.setData({ order: found ? viewOrder(found) : null });
    const active = getOrders().filter(isActive).length;
    if (active) wx.setTabBarBadge({ index: 1, text: String(active) });
    else wx.removeTabBarBadge({ index: 1 });
  },

  copy() {
    copyOrder(this.data.order).catch(() => toast("复制失败，请直接截图"));
  },

  openOrder() {
    wx.redirectTo({ url: "/pages/order-detail/index?id=" + this.data.order._id });
  },

  backToMenu() {
    wx.switchTab({ url: "/pages/menu/index" });
  },
});
