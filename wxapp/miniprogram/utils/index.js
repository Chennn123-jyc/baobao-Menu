/* 共享工具：配置、状态字典、格式化、购物车、本地订单。纯前端版本，不依赖云开发 */

const DISHES = require("./menu.js");

const SHOP = {
  name: "bbMenu 私厨",
  tagline: "一份只做给一个人的菜单",
  guest: "小满",
  greeting: "今天想吃点什么？",
  notice: "今晚 18:30 开饭，想吃什么随便点～",
};

const DINE_TYPES = ["堂食", "外带"];
const DINE_TIMES = ["现在", "今天 18:30", "今天 19:00", "今天 19:30"];
const NOTE_PRESETS = ["少油", "少盐", "不要香菜", "多加辣", "多放醋"];

const STATUS = {
  pending: { label: "待接单", title: "已下单，等主厨接单", sub: "主厨看到后会第一时间接单" },
  accepted: { label: "已接单", title: "主厨已接单", sub: "食材准备中，稍等片刻" },
  cooking: { label: "备菜中", title: "正在厨房里忙活", sub: "马上就好" },
  done: { label: "已完成", title: "已上桌，开饭啦", sub: "趁热吃" },
  cancelled: { label: "已取消", title: "订单已取消", sub: "随时可以重新点" },
};
const ACTIVE = ["pending", "accepted", "cooking"];

function money(n) {
  return "¥" + (n % 1 === 0 ? n : n.toFixed(2));
}

function pad(n, len) {
  let s = String(n);
  while (s.length < len) s = "0" + s;
  return s;
}

function fmtTime(ts) {
  const d = new Date(ts);
  return pad(d.getMonth() + 1, 2) + "-" + pad(d.getDate(), 2) + " " + pad(d.getHours(), 2) + ":" + pad(d.getMinutes(), 2);
}

function orderNo(id) {
  return "BB" + String(id).slice(-4).toUpperCase();
}

function toast(title) {
  wx.showToast({ title, icon: "none", duration: 1800 });
}

function isActive(order) {
  return ACTIVE.indexOf(order.status) >= 0;
}

function tagClass(t) {
  if (/招牌|推荐|辣/.test(t)) return "tag-brand";
  if (/素|清淡/.test(t)) return "tag-herb";
  return "";
}

/* 标签整理成 [{ t, cls }]，cls 是 common.wxss 里的类名 */
function tagList(dish) {
  return ((dish && dish.tags) || []).map((t) => ({ t: t, cls: tagClass(t) }));
}

/* ---------- 购物车：存在本地，结构为 [{ key, dishId, name, price, img, choices, qty }] ---------- */
function defaultChoices(dish) {
  return ((dish && dish.specs) || []).map((g) => g.choices[0]);
}

function cartKey(dishId, choices) {
  return dishId + "|" + choices.join("/");
}

function getCart() {
  return wx.getStorageSync("bbmenu_cart") || [];
}

function setCart(cart) {
  wx.setStorageSync("bbmenu_cart", cart);
}

function addToCart(dish, choices, qty) {
  const cart = getCart();
  const key = cartKey(dish._id, choices);
  const item = cart.find((it) => it.key === key);
  if (item) item.qty = Math.min(20, item.qty + qty);
  else cart.push({ key, dishId: dish._id, name: dish.name, price: dish.price, img: dish.img, choices: choices.slice(), qty });
  setCart(cart);
  return cart;
}

function setCartQty(key, qty) {
  const cart = getCart();
  const i = cart.findIndex((it) => it.key === key);
  if (i < 0) return cart;
  if (qty <= 0) cart.splice(i, 1);
  else cart[i].qty = Math.min(20, qty);
  setCart(cart);
  return cart;
}

/* 减掉这个菜品最后加入的那一份规格 */
function subDish(dishId) {
  const cart = getCart();
  for (let i = cart.length - 1; i >= 0; i--) {
    if (cart[i].dishId === dishId) {
      cart.splice(i, 1);
      break;
    }
  }
  setCart(cart);
  return cart;
}

function dishQty(cart, dishId) {
  return cart.reduce((n, it) => (it.dishId === dishId ? n + it.qty : n), 0);
}

function cartCount(cart) {
  return cart.reduce((n, it) => n + it.qty, 0);
}

function cartTotal(cart) {
  return cart.reduce((n, it) => n + it.price * it.qty, 0);
}

/* 购物车整理成弹层直接可用的结构 */
function viewCart(cart) {
  return (cart || getCart()).map((it) =>
    Object.assign({}, it, {
      choicesText: (it.choices || []).join(" / "),
      subText: money(it.price * it.qty),
    })
  );
}

/* 再来一单：把订单里的菜品重新加回购物车，售罄的跳过 */
function reorder(order) {
  const cart = getCart();
  const skipped = [];
  let added = 0;
  (order.items || []).forEach((it) => {
    const d = DISHES.find((x) => x._id === it.dishId);
    if (!d || d.soldOut) {
      skipped.push(it.name);
      return;
    }
    const choices = it.choices && it.choices.length === (d.specs || []).length ? it.choices.slice() : defaultChoices(d);
    const key = cartKey(d._id, choices);
    const hit = cart.find((c) => c.key === key);
    if (hit) hit.qty = Math.min(20, hit.qty + it.qty);
    else cart.push({ key: key, dishId: d._id, name: d.name, price: d.price, img: d.img, choices: choices, qty: it.qty });
    added += it.qty;
  });
  setCart(cart);
  return { added: added, skipped: skipped };
}

/* ---------- 订单：存在本机，没有主厨端，状态只会是「待接单」或「已取消」 ---------- */
function getOrders() {
  return wx.getStorageSync("bbmenu_orders") || [];
}

function getOrder(id) {
  return getOrders().find((o) => o._id === id) || null;
}

function addOrder(order) {
  const orders = getOrders();
  orders.unshift(order);
  wx.setStorageSync("bbmenu_orders", orders);
  return order;
}

function setOrderStatus(id, status) {
  const orders = getOrders();
  const order = orders.find((o) => o._id === id);
  if (!order) return null;
  order.status = status;
  order.log = (order.log || []).concat([{ status: status, at: Date.now() }]);
  wx.setStorageSync("bbmenu_orders", orders);
  return order;
}

/* 把订单整理成页面直接可用的结构 */
function viewOrder(o) {
  const st = STATUS[o.status];
  const log = o.log || [];
  const lastAt = log.length ? log[log.length - 1].at : o.createdAt;
  return Object.assign({}, o, {
    no: orderNo(o._id),
    createdText: fmtTime(o.createdAt),
    statusLabel: st.label,
    statusTitle: st.title,
    statusSub: o.status === "cancelled" ? st.sub : st.sub + " · " + fmtTime(lastAt) + " 更新",
    totalText: money(o.total),
    items: (o.items || []).map((it) =>
      Object.assign({}, it, {
        key: it.dishId + "|" + (it.choices || []).join("/"),
        choicesText: (it.choices || []).join(" / "),
        subText: money(it.price * it.qty),
      })
    ),
  });
}

/* 订单文字版，方便顾客复制后粘贴到微信发给主厨 */
function orderText(order) {
  const v = viewOrder(order);
  const lines = [
    SHOP.name + " · 订单",
    "订单号：" + v.no,
    "下单时间：" + v.createdText,
    "就餐：" + v.dineType + " · " + v.dineTime,
    "菜品：",
  ];
  v.items.forEach((it) => {
    lines.push("- " + it.name + (it.choicesText ? "（" + it.choicesText + "）" : "") + " ×" + it.qty + "  " + it.subText);
  });
  lines.push("共 " + order.count + " 件，合计 " + v.totalText);
  if (order.note) lines.push("备注：" + order.note);
  return lines.join("\n");
}

function copyOrder(order) {
  return new Promise((resolve, reject) => {
    wx.setClipboardData({ data: orderText(order), success: resolve, fail: reject });
  });
}

module.exports = {
  DISHES,
  SHOP,
  DINE_TYPES,
  DINE_TIMES,
  NOTE_PRESETS,
  STATUS,
  ACTIVE,
  money,
  fmtTime,
  orderNo,
  toast,
  isActive,
  tagClass,
  tagList,
  defaultChoices,
  cartKey,
  getCart,
  setCart,
  addToCart,
  setCartQty,
  subDish,
  dishQty,
  cartCount,
  cartTotal,
  viewCart,
  reorder,
  getOrders,
  getOrder,
  addOrder,
  setOrderStatus,
  viewOrder,
  orderText,
  copyOrder,
};
