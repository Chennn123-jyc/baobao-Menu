const {
  DINE_TYPES,
  DINE_TIMES,
  NOTE_PRESETS,
  money,
  toast,
  getCart,
  setCart,
  viewCart,
  cartCount,
  cartTotal,
  addOrder,
} = require("../../utils/index.js");

function chipsOf(note) {
  const parts = note.split(/[，,]/).map((s) => s.trim()).filter(Boolean);
  return NOTE_PRESETS.map((t) => ({ t: t, on: parts.indexOf(t) >= 0 }));
}

Page({
  data: {
    dineTypes: DINE_TYPES,
    dineTimes: DINE_TIMES,
    dineType: DINE_TYPES[0],
    dineTime: DINE_TIMES[0],
    note: "",
    chips: chipsOf(""),
    items: [],
    count: 0,
    totalText: "¥0",
  },

  onShow() {
    const cart = getCart();
    if (!cart.length) {
      wx.switchTab({ url: "/pages/menu/index" });
      return;
    }
    this.setData({
      items: viewCart(cart),
      count: cartCount(cart),
      totalText: money(cartTotal(cart)),
    });
  },

  pickDineType(e) {
    this.setData({ dineType: e.currentTarget.dataset.val });
  },

  pickDineTime(e) {
    this.setData({ dineTime: e.currentTarget.dataset.val });
  },

  toggleNote(e) {
    const val = e.currentTarget.dataset.val;
    const parts = this.data.note.split(/[，,]/).map((s) => s.trim()).filter(Boolean);
    const i = parts.indexOf(val);
    if (i >= 0) parts.splice(i, 1);
    else parts.push(val);
    const note = parts.join("，");
    this.setData({ note: note, chips: chipsOf(note) });
  },

  onNote(e) {
    const note = e.detail.value || "";
    this.setData({ note: note, chips: chipsOf(note) });
  },

  /* 纯前端版本：订单只存在本机，提交后去成功页截图或复制文字发给主厨 */
  submit() {
    const cart = getCart();
    if (!cart.length) {
      toast("购物车是空的");
      return;
    }
    const now = Date.now();
    const order = {
      _id: String(now),
      items: cart.map((it) => ({
        dishId: it.dishId,
        name: it.name,
        price: it.price,
        img: it.img,
        choices: it.choices,
        qty: it.qty,
      })),
      count: cartCount(cart),
      total: cartTotal(cart),
      dineType: this.data.dineType,
      dineTime: this.data.dineTime,
      note: this.data.note.replace(/\s+$/, ""),
      status: "pending",
      log: [{ status: "pending", at: now }],
      createdAt: now,
    };
    addOrder(order);
    setCart([]);
    wx.redirectTo({ url: "/pages/success/index?id=" + order._id });
  },
});
