const {
  SHOP,
  DISHES,
  money,
  toast,
  getCart,
  setCart,
  addToCart,
  setCartQty,
  subDish,
  dishQty,
  cartCount,
  cartTotal,
  defaultChoices,
  viewCart,
  tagList,
  getOrders,
  isActive,
} = require("../../utils/index.js");

function buildCats(dishes, cart) {
  const cats = [];
  dishes.forEach((d) => {
    let cat = cats.find((c) => c.id === d.cat);
    if (!cat) {
      cat = { id: d.cat, name: d.catName, qty: 0, dishes: [] };
      cats.push(cat);
    }
    const qty = dishQty(cart, d._id);
    cat.qty += qty;
    cat.dishes.push(Object.assign({}, d, { tagList: tagList(d), qty: qty }));
  });
  return cats;
}

Page({
  data: {
    shop: SHOP,
    cats: [],
    featured: [],
    activeCat: "",
    scrollTop: 0,
    cart: [],
    cartCount: 0,
    cartTotalText: "未选购菜品",
    sheetDish: null,
    dishSheetShow: false,
    cartSheetShow: false,
  },

  onShow() {
    this.load();
    const active = getOrders().filter(isActive).length;
    if (active) wx.setTabBarBadge({ index: 1, text: String(active) });
    else wx.removeTabBarBadge({ index: 1 });
  },

  load() {
    this.dishes = DISHES;
    // 菜单里被删掉的菜品，顺手从购物车清掉
    const cart = getCart().filter((it) => DISHES.some((d) => d._id === it.dishId));
    setCart(cart);
    const count = cartCount(cart);
    this.setData(
      {
        cats: buildCats(DISHES, cart),
        featured: DISHES.filter((d) => d.featured).map((d) => Object.assign({}, d, { tagList: tagList(d) })),
        activeCat: DISHES.length ? DISHES[0].cat : "",
        cart: viewCart(cart),
        cartCount: count,
        cartTotalText: count ? money(cartTotal(cart)) : "未选购菜品",
      },
      () => this.measure(0)
    );
  },

  /* 量出每个分类区块在滚动内容里的位置，用来点分类跳转和滚动时高亮 */
  measure(times) {
    const q = wx.createSelectorQuery();
    q.select("#menuScroll").boundingClientRect();
    q.select("#menuScroll").scrollOffset();
    q.select("#menuInner").boundingClientRect();
    q.selectAll(".cat-section").boundingClientRect();
    q.exec((res) => {
      const view = res[0];
      const scroll = res[1];
      const inner = res[2];
      const secs = res[3];
      if (!view || !scroll || !inner || !secs || secs.length !== this.data.cats.length) {
        if (times < 5) setTimeout(() => this.measure(times + 1), 200);
        return;
      }
      const offsets = {};
      secs.forEach((s) => {
        offsets[s.id.slice(4)] = s.top - view.top + scroll.scrollTop;
      });
      this.offsets = offsets;
      this.viewHeight = view.height;
      this.contentHeight = inner.height;
    });
  },

  onScroll(e) {
    const top = e.detail.scrollTop;
    const now = Date.now();
    if (now < (this.spyLock || 0) || now - (this.lastSpy || 0) < 80) return;
    this.lastSpy = now;
    if (!this.offsets || !this.data.cats.length) return;
    const cats = this.data.cats;
    let current = cats[0].id;
    cats.forEach((c) => {
      if (this.offsets[c.id] - 12 <= top) current = c.id;
    });
    if (top + this.viewHeight >= this.contentHeight - 4) current = cats[cats.length - 1].id;
    if (current !== this.data.activeCat) this.setData({ activeCat: current });
  },

  pickCat(e) {
    const id = e.currentTarget.dataset.cat;
    if (!this.offsets || this.offsets[id] === undefined) return;
    const top = Math.max(0, Math.round(this.offsets[id] - 8));
    this.spyLock = Date.now() + 700;
    // 值和上次一样时滚动不会触发，所以故意错开 1rpx
    this.setData({ activeCat: id, scrollTop: this.data.scrollTop === top ? top + 1 : top });
  },

  refreshCart() {
    const cart = getCart();
    const count = cartCount(cart);
    this.setData({
      cats: buildCats(DISHES, cart),
      cart: viewCart(cart),
      cartCount: count,
      cartTotalText: count ? money(cartTotal(cart)) : "未选购菜品",
      cartSheetShow: this.data.cartSheetShow && count > 0,
    });
  },

  openDish(e) {
    const dish = DISHES.find((d) => d._id === e.currentTarget.dataset.id);
    if (!dish) return;
    this.setData({ sheetDish: Object.assign({}, dish, { tagList: tagList(dish) }), dishSheetShow: true });
  },

  closeDish() {
    this.setData({ dishSheetShow: false });
  },

  addFromSheet(e) {
    const detail = e.detail;
    const dish = DISHES.find((d) => d._id === detail.dishId);
    if (!dish || dish.soldOut) return;
    addToCart(dish, detail.choices, detail.qty);
    this.setData({ dishSheetShow: false });
    this.refreshCart();
    toast("已加入购物车");
  },

  quickAdd(e) {
    const dish = DISHES.find((d) => d._id === e.currentTarget.dataset.id);
    if (!dish || dish.soldOut) return;
    addToCart(dish, defaultChoices(dish), 1);
    this.refreshCart();
  },

  quickSub(e) {
    subDish(e.currentTarget.dataset.id);
    this.refreshCart();
  },

  openCart() {
    if (!this.data.cartCount) {
      toast("购物车还是空的");
      return;
    }
    this.setData({ cartSheetShow: true });
  },

  closeCart() {
    this.setData({ cartSheetShow: false });
  },

  cartStep(e) {
    const detail = e.detail;
    const item = getCart().find((it) => it.key === detail.key);
    if (!item) return;
    setCartQty(detail.key, item.qty + detail.delta);
    this.refreshCart();
  },

  clearCart() {
    setCart([]);
    this.refreshCart();
    toast("已清空购物车");
  },

  checkout() {
    if (!this.data.cartCount) {
      toast("先选点想吃的吧");
      return;
    }
    this.setData({ cartSheetShow: false, dishSheetShow: false });
    wx.navigateTo({ url: "/pages/checkout/index" });
  },

  noop() {},
});
