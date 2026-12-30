/* bbMenu · 私房菜单 H5 原型 —— 交互逻辑
   结构：图标 → 工具 → 状态 → 菜单页 → 菜品详情 → 购物车 → 确认订单 → 订单 → 入口 → 事件绑定 → 启动 */
(function () {
  'use strict';

  var DATA = window.BBMENU;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 图标 ---------- */
  var ICONS = {
    bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M9 20.5h6"/><path d="M8.5 7.5c0-1.4 1-2 1-3.4"/><path d="M12 7.5c0-1.4 1-2 1-3.4"/><path d="M15.5 7.5c0-1.4 1-2 1-3.4"/>',
    receipt: '<path d="M7 3.5h10a1 1 0 0 1 1 1V20l-3-2-3 2-3-2-3 2V4.5a1 1 0 0 1 1-1Z"/><path d="M9.5 8.5h5"/><path d="M9.5 12.5h5"/>',
    cart: '<path d="M3 4.5h2.3l1.7 9.3a1.8 1.8 0 0 0 1.8 1.5h7.5a1.8 1.8 0 0 0 1.7-1.3L20 7.5H6.3"/><circle cx="10" cy="19" r="1.2"/><circle cx="16.5" cy="19" r="1.2"/>',
    plus: '<path d="M12 5.5v13"/><path d="M5.5 12h13"/>',
    minus: '<path d="M5.5 12h13"/>',
    close: '<path d="M6.5 6.5l11 11"/><path d="M17.5 6.5l-11 11"/>',
    back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.8 7l.9 12a1.5 1.5 0 0 0 1.5 1.4h5.6a1.5 1.5 0 0 0 1.5-1.4l.9-12"/>',
    more: '<circle cx="6" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2.2"/>'
  };

  function icon(name, size) {
    return '<svg class="icon" viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) +
      '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[name] + '</svg>';
  }

  var HERO_ART = '<svg viewBox="0 0 104 104" fill="none" aria-hidden="true">' +
    '<ellipse cx="52" cy="92" rx="34" ry="6" fill="#E7C7A6" opacity=".55"/>' +
    '<path d="M12 52h80c0 20-18 36-40 36S12 72 12 52Z" fill="#fff"/>' +
    '<path d="M12 52h80" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M36 40c0-7 6-9 6-16M52 40c0-7 6-9 6-16M68 40c0-7 6-9 6-16" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity=".65"/>' +
    '</svg>';

  var EMPTY_ART = '<svg class="empty-art" viewBox="0 0 96 96" fill="none" aria-hidden="true">' +
    '<circle cx="48" cy="48" r="44" fill="#EFE6D8" opacity=".7"/>' +
    '<path d="M22 50h52c0 14-12 24-26 24S22 64 22 50Z" fill="#fff" stroke="#DCCEB8" stroke-width="2"/>' +
    '<path d="M30 50h36" stroke="#C9481F" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M56 24l18 20M62 22l16 18" stroke="#DCCEB8" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';

  /* ---------- 工具 ---------- */
  function memory(kind) {
    var api = kind === 'session' ? sessionStorage : localStorage;
    return {
      get: function (key, fallback) {
        try {
          var raw = api.getItem('bbmenu:' + key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
      },
      set: function (key, value) {
        try { api.setItem('bbmenu:' + key, JSON.stringify(value)); } catch (e) { /* 隐私模式下忽略 */ }
      },
      remove: function (key) {
        try { api.removeItem('bbmenu:' + key); } catch (e) { /* 忽略 */ }
      }
    };
  }
  var store = memory('local');
  var session = memory('session');

  function money(n) { return '¥' + (n % 1 === 0 ? n : n.toFixed(2)); }
  function pad(n, len) { var s = String(n); while (s.length < len) s = '0' + s; return s; }
  function fmtTime(ts) {
    var d = new Date(ts);
    return pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2) + ' ' + pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 状态 ---------- */
  var STATUS = {
    pending: { label: '待接单', title: '已下单，等主厨接单', sub: '主厨看到后会第一时间接单' },
    accepted: { label: '已接单', title: '主厨已接单', sub: '食材准备中，稍等片刻' },
    cooking: { label: '备菜中', title: '正在厨房里忙活', sub: '马上就好' },
    done: { label: '已完成', title: '已上桌，开饭啦', sub: '趁热吃' },
    cancelled: { label: '已取消', title: '订单已取消', sub: '随时可以重新点' }
  };
  var ACTIVE = ['pending', 'accepted', 'cooking'];
  var NEXT = { pending: 'accepted', accepted: 'cooking', cooking: 'done' };
  var DEMO_LABEL = { pending: '模拟主厨接单', accepted: '模拟开始备菜', cooking: '模拟出餐完成' };

  var cart = store.get('cart', []);
  var orders = store.get('orders', []);
  var state = {
    view: 'gate',
    cart: Array.isArray(cart) ? cart : [],
    orders: Array.isArray(orders) ? orders : [],
    activeCat: DATA.categories[0].id,
    ordersTab: 'active',
    sheet: null,          // 'detail' | 'cart' | null
    detail: null,         // { dishId, choices, qty }
    checkout: { dineType: DATA.dineTypes[0], dineTime: DATA.dineTimes[0], note: '' },
    successOrderId: null,
    currentOrderId: null,
    armed: null,          // 等待二次确认的操作
    spyLock: 0
  };

  var app = $('#app');
  var screen = $('#screen');
  var menuScroll = $('#menuScroll');
  var catNav = $('#catNav');
  var cartBar = $('#cartBar');
  var cartBtn = $('#cartBtn');
  var sheetLayer = $('#sheetLayer');
  var sheet = $('#sheet');
  var toastEl = $('#toast');

  function dishById(id) {
    for (var i = 0; i < DATA.dishes.length; i++) if (DATA.dishes[i].id === id) return DATA.dishes[i];
    return null;
  }
  function orderById(id) {
    for (var i = 0; i < state.orders.length; i++) if (state.orders[i].id === id) return state.orders[i];
    return null;
  }
  function isActive(o) { return ACTIVE.indexOf(o.status) >= 0; }
  function defaultChoices(d) { return (d.specs || []).map(function (g) { return g.choices[0]; }); }
  function cartKey(dishId, choices) { return dishId + '|' + choices.join('/'); }
  function sum(list, fn) { return list.reduce(function (n, it) { return n + fn(it); }, 0); }
  function dishQty(id) { return sum(state.cart, function (it) { return it.dishId === id ? it.qty : 0; }); }
  function cartCount() { return sum(state.cart, function (it) { return it.qty; }); }
  function cartTotal() {
    return sum(state.cart, function (it) { var d = dishById(it.dishId); return d ? d.price * it.qty : 0; });
  }
  function catCount(catId) {
    return sum(state.cart, function (it) { var d = dishById(it.dishId); return d && d.cat === catId ? it.qty : 0; });
  }
  function saveCart() { store.set('cart', state.cart); }

  /* ---------- 菜单页 ---------- */
  function tagClass(t) {
    if (/招牌|推荐|辣/.test(t)) return 'tag-brand';
    if (/素|清淡/.test(t)) return 'tag-herb';
    return '';
  }
  function tagsHtml(d) {
    return (d.tags || []).map(function (t) {
      return '<span class="tag ' + tagClass(t) + '">' + esc(t) + '</span>';
    }).join('');
  }
  function dishCard(d) {
    var action = d.soldOut
      ? '<span class="soldout-text">今日售罄</span>'
      : '<div class="stepper is-empty" data-dish-step="' + d.id + '">' +
          '<button class="step-btn minus" data-act="quickSub" data-id="' + d.id + '" aria-label="减少">' + icon('minus', 15) + '</button>' +
          '<span class="step-qty">0</span>' +
          '<button class="step-btn plus" data-act="quickAdd" data-id="' + d.id + '" aria-label="增加">' + icon('plus', 15) + '</button>' +
        '</div>';
    return '<article class="dish' + (d.soldOut ? ' is-soldout' : '') + '" data-act="openDish" data-id="' + d.id + '">' +
      '<div class="dish-media"><img src="' + d.img + '" alt="' + esc(d.name) + '" loading="lazy">' +
        (d.soldOut ? '<span class="soldout-flag">已售罄</span>' : '') + '</div>' +
      '<div class="dish-body">' +
        '<h4 class="dish-name">' + esc(d.name) + '</h4>' +
        '<p class="dish-desc">' + esc(d.desc) + '</p>' +
        '<div class="dish-tags">' + tagsHtml(d) + '</div>' +
        '<div class="dish-foot"><span class="price"><small>¥</small>' + d.price + '</span>' + action + '</div>' +
      '</div></article>';
  }
  function renderHero() {
    var s = DATA.shop;
    $('#hero').innerHTML =
      '<div class="hero-top">' +
        '<div class="hero-text">' +
          '<div class="hero-greet">Hi，' + esc(s.guest) + '</div>' +
          '<div class="hero-title">' + esc(s.greeting) + '</div>' +
        '</div>' +
        '<div class="hero-art">' + HERO_ART + '</div>' +
      '</div>' +
      (s.notice ? '<div class="hero-notice">' + icon('clock', 14) + '<span>' + esc(s.notice) + '</span></div>' : '');
  }
  function renderFeatured() {
    var list = DATA.dishes.filter(function (d) { return d.featured; });
    if (!list.length) return;
    $('#featured').innerHTML =
      '<div class="section-head"><h2 class="section-title">主厨推荐</h2><span class="section-sub">今天最拿手的几道</span></div>' +
      '<div class="featured-track no-scrollbar">' + list.map(function (d) {
        return '<button class="feat-card" data-act="openDish" data-id="' + d.id + '">' +
          '<img src="' + d.img + '" alt="" loading="lazy">' +
          '<span class="feat-tag">' + icon('star', 11) + '推荐</span>' +
          '<span class="feat-info"><span class="feat-name">' + esc(d.name) + '</span><span class="feat-price">¥' + d.price + '</span></span>' +
        '</button>';
      }).join('') + '</div>';
  }
  function renderMenu() {
    catNav.innerHTML = DATA.categories.map(function (c) {
      return '<button class="cat-item" data-act="pickCat" data-cat="' + c.id + '">' + esc(c.name) +
        '<span class="cat-badge" data-cat-badge="' + c.id + '" hidden>0</span></button>';
    }).join('');
    $('#dishList').innerHTML = DATA.categories.map(function (c) {
      var dishes = DATA.dishes.filter(function (d) { return d.cat === c.id; });
      if (!dishes.length) return '';
      return '<section class="cat-section" id="sec-' + c.id + '"><h3 class="cat-section-title">' + esc(c.name) + '</h3>' +
        dishes.map(dishCard).join('') + '</section>';
    }).join('');
    markActiveCat();
  }
  function markActiveCat() {
    $$('.cat-item', catNav).forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-cat') === state.activeCat);
    });
    var el = $('.cat-item.is-active', catNav);
    if (!el) return;
    var top = el.offsetTop;
    if (top < catNav.scrollTop || top + el.offsetHeight > catNav.scrollTop + catNav.clientHeight) {
      catNav.scrollTop = top - catNav.clientHeight / 2 + el.offsetHeight / 2;
    }
  }
  function onMenuScroll() {
    if (Date.now() < state.spyLock) return;
    var base = menuScroll.getBoundingClientRect().top;
    var current = DATA.categories[0].id;
    DATA.categories.forEach(function (c) {
      var sec = $('#sec-' + c.id);
      if (sec && sec.getBoundingClientRect().top - base <= 12) current = c.id;
    });
    var last = DATA.categories[DATA.categories.length - 1].id;
    if (menuScroll.scrollTop + menuScroll.clientHeight >= menuScroll.scrollHeight - 4) current = last;
    if (current !== state.activeCat) { state.activeCat = current; markActiveCat(); }
  }
  function scrollToCat(catId) {
    var sec = $('#sec-' + catId);
    if (!sec) return;
    var top = sec.getBoundingClientRect().top - menuScroll.getBoundingClientRect().top + menuScroll.scrollTop - 8;
    state.activeCat = catId;
    markActiveCat();
    state.spyLock = Date.now() + 700;
    menuScroll.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  /* ---------- 购物车 ---------- */
  function addToCart(dishId, choices, qty) {
    var key = cartKey(dishId, choices);
    var item = null;
    state.cart.forEach(function (it) { if (it.key === key) item = it; });
    if (item) item.qty += qty;
    else state.cart.push({ key: key, dishId: dishId, choices: choices.slice(), qty: qty });
    saveCart();
    refreshCartUI();
    cartBtn.classList.remove('bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('bump');
  }
  function setCartQty(key, qty) {
    for (var i = 0; i < state.cart.length; i++) {
      if (state.cart[i].key !== key) continue;
      if (qty <= 0) state.cart.splice(i, 1); else state.cart[i].qty = qty;
      break;
    }
    saveCart();
    refreshCartUI();
  }
  function quickSub(dishId) {
    for (var i = state.cart.length - 1; i >= 0; i--) {
      if (state.cart[i].dishId === dishId) { setCartQty(state.cart[i].key, state.cart[i].qty - 1); return; }
    }
  }
  function refreshCartUI() {
    $$('[data-dish-step]').forEach(function (el) {
      var q = dishQty(el.getAttribute('data-dish-step'));
      el.classList.toggle('is-empty', q === 0);
      $('.step-qty', el).textContent = q;
    });
    $$('[data-cat-badge]').forEach(function (el) {
      var n = catCount(el.getAttribute('data-cat-badge'));
      el.textContent = n;
      el.hidden = n === 0;
    });
    var n = cartCount();
    cartBar.classList.toggle('is-empty', n === 0);
    $('#cartBadge').textContent = n;
    $('#cartBadge').hidden = n === 0;
    $('#cartTotal').textContent = n ? money(cartTotal()) : '未选购菜品';
    $('#cartHint').textContent = n ? '共 ' + n + ' 件' : '看看想吃点什么';
    if (state.sheet === 'cart') { if (n) renderCartSheet(); else closeSheet(); }
  }

  /* ---------- 弹层 ---------- */
  function openSheet() {
    sheetLayer.hidden = false;
    requestAnimationFrame(function () { sheetLayer.classList.add('is-open'); });
  }
  function closeSheet() {
    if (!state.sheet) return;
    state.sheet = null;
    screen.removeAttribute('data-sheet');
    sheetLayer.classList.remove('is-open');
    setTimeout(function () { if (!state.sheet) sheetLayer.hidden = true; }, 280);
  }

  function openDetail(dishId) {
    var d = dishById(dishId);
    if (!d) return;
    state.detail = { dishId: dishId, choices: defaultChoices(d), qty: 1 };
    state.sheet = 'detail';
    screen.setAttribute('data-sheet', 'detail');
    sheet.className = 'sheet';
    renderDetail();
    openSheet();
  }
  function renderDetail() {
    var d = dishById(state.detail.dishId);
    var st = state.detail;
    var keep = $('.sheet-body', sheet);
    keep = keep ? keep.scrollTop : 0;

    var specs = (d.specs || []).map(function (g, gi) {
      return '<div class="spec-group"><div class="spec-title">' + esc(g.name) + '</div><div class="spec-choices">' +
        g.choices.map(function (c) {
          return '<button class="chip' + (st.choices[gi] === c ? ' is-on' : '') + '" data-act="pickSpec" data-gi="' + gi +
            '" data-val="' + esc(c) + '">' + esc(c) + '</button>';
        }).join('') + '</div></div>';
    }).join('');

    var foot = d.soldOut
      ? '<button class="btn btn-block is-disabled" disabled>今日已售罄</button>'
      : '<div class="stepper">' +
          '<button class="step-btn minus" data-act="detailStep" data-delta="-1" aria-label="减少">' + icon('minus', 16) + '</button>' +
          '<span class="step-qty">' + st.qty + '</span>' +
          '<button class="step-btn plus" data-act="detailStep" data-delta="1" aria-label="增加">' + icon('plus', 16) + '</button>' +
        '</div>' +
        '<button class="btn btn-primary btn-block" data-act="addFromDetail">加入购物车 · ' + money(d.price * st.qty) + '</button>';

    sheet.innerHTML =
      '<button class="sheet-close" data-act="closeSheet" aria-label="关闭">' + icon('close', 18) + '</button>' +
      '<div class="sheet-body">' +
        '<div class="detail-media"><img src="' + d.img + '" alt="' + esc(d.name) + '"></div>' +
        '<div class="detail-main">' +
          '<div class="detail-head"><h2 class="detail-name">' + esc(d.name) + '</h2>' +
            '<span class="price"><small>¥</small>' + d.price + '</span></div>' +
          '<p class="detail-desc">' + esc(d.desc) + '</p>' +
          '<div class="detail-meta">' + tagsHtml(d) + '</div>' + specs +
        '</div>' +
      '</div>' +
      '<div class="sheet-foot">' + foot + '</div>';

    var body = $('.sheet-body', sheet);
    if (body) body.scrollTop = keep;
  }

  function openCart() {
    if (!cartCount()) { toast('购物车还是空的'); return; }
    state.sheet = 'cart';
    screen.setAttribute('data-sheet', 'cart');
    sheet.className = 'sheet is-cart';
    renderCartSheet();
    openSheet();
  }
  function renderCartSheet() {
    var rows = state.cart.map(function (it) {
      var d = dishById(it.dishId);
      if (!d) return '';
      return '<li class="cart-item">' +
        '<span class="order-thumb"><img src="' + d.img + '" alt=""></span>' +
        '<div class="cart-item-main">' +
          '<div class="cart-item-name">' + esc(d.name) + '</div>' +
          (it.choices.length ? '<div class="cart-item-spec">' + esc(it.choices.join(' / ')) + '</div>' : '') +
          '<div class="cart-item-price">' + money(d.price * it.qty) + '</div>' +
        '</div>' +
        '<div class="stepper">' +
          '<button class="step-btn minus" data-act="cartStep" data-key="' + esc(it.key) + '" data-delta="-1" aria-label="减少">' + icon('minus', 16) + '</button>' +
          '<span class="step-qty">' + it.qty + '</span>' +
          '<button class="step-btn plus" data-act="cartStep" data-key="' + esc(it.key) + '" data-delta="1" aria-label="增加">' + icon('plus', 16) + '</button>' +
        '</div></li>';
    }).join('');
    sheet.innerHTML =
      '<div class="sheet-handle"></div>' +
      '<div class="cart-sheet-head">' +
        '<div class="cart-sheet-title">已选菜品<span class="cart-sheet-count">' + cartCount() + ' 件</span></div>' +
        '<button class="cart-clear" data-act="clearCart">' + icon('trash', 15) + '<span>清空</span></button>' +
      '</div>' +
      '<ul class="cart-items sheet-body">' + rows + '</ul>';
  }
  function clearCart() {
    state.cart = [];
    saveCart();
    refreshCartUI();
    toast('已清空购物车');
  }

  /* 破坏性操作统一走「点两次确认」，不弹系统对话框 */
  function disarm() {
    if (!state.armed) return;
    var a = state.armed;
    state.armed = null;
    clearTimeout(a.timer);
    a.target.textContent = a.label;
    a.el.classList.remove('is-arm');
  }
  function armTwice(el, act, id, armedText) {
    var key = act + ':' + id;
    if (state.armed && state.armed.key === key) { disarm(); return true; }
    disarm();
    var target = el.querySelector('span') || el;
    var label = target.textContent;
    target.textContent = armedText;
    el.classList.add('is-arm');
    state.armed = { key: key, el: el, target: target, label: label, timer: setTimeout(disarm, 3000) };
    return false;
  }

  /* ---------- 确认订单 ---------- */
  function orderItemRow(it) {
    return '<div class="order-item">' +
      '<span class="order-thumb"><img src="' + it.img + '" alt=""></span>' +
      '<div class="order-item-main"><div class="order-item-name">' + esc(it.name) + '</div>' +
        (it.choices && it.choices.length ? '<div class="order-item-spec">' + esc(it.choices.join(' / ')) + '</div>' : '') +
      '</div>' +
      '<span class="order-item-qty">×' + it.qty + '</span>' +
      '<span class="order-item-sub">' + money(it.price * it.qty) + '</span></div>';
  }
  function infoRow(label, value, isNum) {
    return '<div class="row"><span class="row-label">' + esc(label) + '</span>' +
      '<span class="row-value' + (isNum ? ' is-num' : '') + '">' + esc(value) + '</span></div>';
  }
  function renderCheckout() {
    var c = state.checkout;
    var items = state.cart.map(function (it) {
      var d = dishById(it.dishId);
      return orderItemRow({ img: d.img, name: d.name, choices: it.choices, qty: it.qty, price: d.price });
    }).join('');
    $('#checkoutBody').innerHTML =
      '<section class="card">' +
        '<div class="field"><div class="field-label">就餐方式</div><div class="seg">' + DATA.dineTypes.map(function (t) {
          return '<button class="seg-item' + (c.dineType === t ? ' is-on' : '') + '" data-act="pickDineType" data-val="' + esc(t) + '">' + esc(t) + '</button>';
        }).join('') + '</div></div>' +
        '<div class="field"><div class="field-label">用餐时间</div><div class="time-chips">' + DATA.dineTimes.map(function (t) {
          return '<button class="chip' + (c.dineTime === t ? ' is-on' : '') + '" data-act="pickDineTime" data-val="' + esc(t) + '">' + esc(t) + '</button>';
        }).join('') + '</div></div>' +
      '</section>' +
      '<section class="card">' + items +
        '<div class="card-foot-row"><span>共 ' + cartCount() + ' 件</span><span>合计 <b>' + money(cartTotal()) + '</b></span></div>' +
      '</section>' +
      '<section class="card">' +
        '<div class="field"><div class="field-label">备注</div>' +
          '<div class="note-chips">' + DATA.notePresets.map(function (t) {
            return '<button class="chip" data-act="toggleNote" data-val="' + esc(t) + '">' + esc(t) + '</button>';
          }).join('') + '</div>' +
          '<textarea class="note-input" id="noteInput" maxlength="80" placeholder="口味、忌口、想说的话都可以写在这">' + esc(c.note) + '</textarea>' +
        '</div>' +
      '</section>';
    $('#checkoutFoot').innerHTML =
      '<div class="bottom-sum"><span class="bottom-total">' + money(cartTotal()) + '</span>' +
        '<span class="bottom-sub">共 ' + cartCount() + ' 件</span></div>' +
      '<button class="btn btn-primary btn-block" data-act="submitOrder">提交订单</button>';
    $('#checkoutBody').scrollTop = 0;
  }
  function toggleNoteChip(val, el) {
    var c = state.checkout;
    var parts = c.note.split(/[，,]/).map(function (s) { return s.trim(); }).filter(Boolean);
    var i = parts.indexOf(val);
    if (i >= 0) parts.splice(i, 1); else parts.push(val);
    c.note = parts.join('，');
    $('#noteInput').value = c.note;
    el.classList.toggle('is-on', i < 0);
  }
  function submitOrder() {
    if (!cartCount()) { toast('购物车是空的'); return; }
    var seq = store.get('seq', 0) + 1;
    store.set('seq', seq);
    var now = Date.now();
    var c = state.checkout;
    var order = {
      id: 'o' + now,
      no: 'BB' + pad(seq, 4),
      createdAt: now,
      status: 'pending',
      log: [{ status: 'pending', at: now }],
      dineType: c.dineType,
      dineTime: c.dineTime,
      note: c.note.replace(/\s+$/, ''),
      items: state.cart.map(function (it) {
        var d = dishById(it.dishId);
        return { dishId: it.dishId, name: d.name, price: d.price, img: d.img, choices: it.choices.slice(), qty: it.qty };
      }),
      count: cartCount(),
      total: cartTotal()
    };
    state.orders.unshift(order);
    store.set('orders', state.orders);
    state.cart = [];
    saveCart();
    state.checkout = { dineType: DATA.dineTypes[0], dineTime: DATA.dineTimes[0], note: '' };
    state.successOrderId = order.id;
    refreshCartUI();
    refreshTabBadge();
    go('success');
  }

  /* ---------- 订单 ---------- */
  function refreshTabBadge() {
    var n = state.orders.filter(isActive).length;
    var badge = $('#tabBadge');
    badge.textContent = n;
    badge.hidden = n === 0;
  }
  function orderCard(o) {
    var thumbs = o.items.slice(0, 4).map(function (it) {
      return '<span class="order-thumb"><img src="' + it.img + '" alt=""></span>';
    }).join('');
    var more = o.items.length > 4 ? '<span class="order-more">等 ' + o.items.length + ' 道菜</span>' : '';
    var cancel = o.status === 'pending'
      ? '<button class="btn btn-sm btn-outline" data-act="cancelOrder" data-id="' + o.id + '">取消订单</button>' : '';
    return '<article class="card order-card">' +
      '<div class="order-card-head" data-act="openOrder" data-id="' + o.id + '">' +
        '<span class="order-no">' + esc(o.no) + ' · ' + fmtTime(o.createdAt) + '</span>' +
        '<span class="status-chip status-' + o.status + '">' + STATUS[o.status].label + '</span>' +
      '</div>' +
      '<div class="order-card-thumbs" data-act="openOrder" data-id="' + o.id + '">' + thumbs + more + '</div>' +
      '<div class="order-card-foot">' +
        '<span class="order-meta">共 ' + o.count + ' 件，合计 <b class="order-total">' + money(o.total) + '</b></span>' +
        '<span class="order-actions">' + cancel +
          '<button class="btn btn-sm btn-ghost" data-act="reorder" data-id="' + o.id + '">再来一单</button></span>' +
      '</div></article>';
  }
  function renderOrders() {
    var active = state.orders.filter(isActive);
    var past = state.orders.filter(function (o) { return !isActive(o); });
    var list = state.ordersTab === 'active' ? active : past;
    function segBtn(tab, label, n) {
      return '<button class="seg-item' + (state.ordersTab === tab ? ' is-on' : '') + '" data-act="ordersTab" data-tab="' + tab + '">' +
        label + (n ? ' ' + n : '') + '</button>';
    }
    var empty = '<div class="empty">' + EMPTY_ART +
      '<div class="empty-title">' + (state.ordersTab === 'active' ? '还没有进行中的订单' : '还没有已完成的订单') + '</div>' +
      '<div class="empty-sub">想吃什么，去菜单里挑挑吧</div>' +
      '<button class="btn btn-ghost btn-sm" data-act="backToMenu">去看看菜单</button></div>';
    var body = $('#ordersBody');
    body.innerHTML =
      '<div class="orders-head"><div class="seg seg-full">' + segBtn('active', '进行中', active.length) + segBtn('past', '已完成', past.length) + '</div></div>' +
      (list.length ? list.map(orderCard).join('') : empty);
    body.scrollTop = 0;
  }
  function renderSuccess() {
    var o = orderById(state.successOrderId);
    if (!o) { go('orders'); return; }
    $('#successBody').innerHTML =
      '<div class="success-ring">' + icon('check', 38) + '</div>' +
      '<h2 class="success-title">下单成功</h2>' +
      '<p class="success-sub">已经告诉主厨啦，等 TA 接单～</p>' +
      '<div class="card success-card">' +
        infoRow('订单号', o.no, true) +
        infoRow('就餐安排', o.dineType + ' · ' + o.dineTime) +
        infoRow('菜品', o.count + ' 件') +
        infoRow('合计', money(o.total), true) +
      '</div>' +
      '<div class="success-actions">' +
        '<button class="btn btn-primary btn-block" data-act="openOrder" data-id="' + o.id + '">查看订单</button>' +
        '<button class="btn btn-ghost btn-block" data-act="backToMenu">回到菜单</button>' +
      '</div>';
  }
  function renderOrderDetail() {
    var o = orderById(state.currentOrderId);
    if (!o) { go('orders'); return; }
    var st = STATUS[o.status];
    var steps = ['pending', 'accepted', 'cooking', 'done'];
    var idx = steps.indexOf(o.status);
    var progress = '';
    if (o.status !== 'cancelled') {
      progress = '<div class="progress">' + steps.map(function (s, i) {
        var cls = (i < idx || o.status === 'done') ? 'is-done' : (i === idx ? 'is-current' : '');
        return '<div class="progress-step ' + cls + '">' +
          '<span class="progress-dot">' + (cls === 'is-done' ? icon('check', 14) : (i + 1)) + '</span>' +
          '<span class="progress-label">' + STATUS[s].label + '</span></div>';
      }).join('') + '</div>';
    }
    var lastAt = o.log.length ? o.log[o.log.length - 1].at : o.createdAt;
    var sub = o.status === 'cancelled' ? st.sub : st.sub + ' · ' + fmtTime(lastAt) + ' 更新';
    var actions = '<div class="detail-actions">' +
      (o.status === 'pending' ? '<button class="btn btn-outline btn-block" data-act="cancelOrder" data-id="' + o.id + '">取消订单</button>' : '') +
      '<button class="btn btn-primary btn-block" data-act="reorder" data-id="' + o.id + '">再来一单</button></div>';
    var demo = NEXT[o.status]
      ? '<button class="demo-link" data-act="advanceOrder" data-id="' + o.id + '">演示用：<b>' + DEMO_LABEL[o.status] + '</b></button>' : '';
    var body = $('#orderDetailBody');
    body.innerHTML =
      '<section class="status-hero' + (o.status === 'cancelled' ? ' is-cancelled' : '') + '">' +
        '<div class="status-hero-title">' + st.title + '</div>' +
        '<div class="status-hero-sub">' + esc(sub) + '</div>' + progress +
      '</section>' +
      '<section class="card">' +
        infoRow('订单号', o.no, true) +
        infoRow('下单时间', fmtTime(o.createdAt), true) +
        infoRow('就餐方式', o.dineType) +
        infoRow('用餐时间', o.dineTime) +
        (o.note ? infoRow('备注', o.note) : '') +
      '</section>' +
      '<section class="card">' + o.items.map(orderItemRow).join('') +
        '<div class="card-foot-row"><span>共 ' + o.count + ' 件</span><span>合计 <b>' + money(o.total) + '</b></span></div>' +
      '</section>' + actions + demo;
    body.scrollTop = 0;
  }
  function cancelOrder(id, el) {
    if (!armTwice(el, 'cancelOrder', id, '确认取消？')) return;
    var o = orderById(id);
    if (!o || o.status !== 'pending') return;
    o.status = 'cancelled';
    o.log.push({ status: 'cancelled', at: Date.now() });
    store.set('orders', state.orders);
    refreshTabBadge();
    toast('订单已取消');
    if (state.view === 'order-detail') renderOrderDetail(); else renderOrders();
  }
  function advanceOrder(id) {
    var o = orderById(id);
    if (!o) return;
    var next = NEXT[o.status];
    if (!next) return;
    o.status = next;
    o.log.push({ status: next, at: Date.now() });
    store.set('orders', state.orders);
    refreshTabBadge();
    toast('订单状态已更新：' + STATUS[next].label);
    renderOrderDetail();
  }
  function reorder(id) {
    var o = orderById(id);
    if (!o) return;
    var skipped = [];
    var added = 0;
    o.items.forEach(function (it) {
      var d = dishById(it.dishId);
      if (!d || d.soldOut) { skipped.push(it.name); return; }
      var choices = it.choices && it.choices.length === (d.specs || []).length ? it.choices : defaultChoices(d);
      var key = cartKey(it.dishId, choices);
      var item = null;
      state.cart.forEach(function (c) { if (c.key === key) item = c; });
      if (item) item.qty += it.qty;
      else state.cart.push({ key: key, dishId: it.dishId, choices: choices.slice(), qty: it.qty });
      added += it.qty;
    });
    saveCart();
    refreshCartUI();
    go('menu');
    menuScroll.scrollTo({ top: 0, behavior: 'smooth' });
    toast(!added ? '这单的菜都已售罄' : (skipped.length ? '已加入购物车，' + skipped.join('、') + ' 已售罄' : '已加入购物车'));
  }

  /* ---------- 视图切换 ---------- */
  function go(view) {
    state.view = view;
    hideToast();   // 上一个页面的提示不带进新页面
    if (state.sheet) closeSheet();
    app.setAttribute('data-view', view);
    $$('.view', screen).forEach(function (v) { v.classList.toggle('is-active', v.id === 'view-' + view); });
    $$('.tab').forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-tab') === view); });
    cartBar.hidden = view !== 'menu';
    if (view === 'menu') refreshCartUI();
    if (view === 'orders') renderOrders();
    if (view === 'checkout') renderCheckout();
    if (view === 'success') renderSuccess();
    if (view === 'order-detail') renderOrderDetail();
  }

  /* ---------- 反馈 ---------- */
  var toastTimer = 0;
  function hideToast() {
    clearTimeout(toastTimer);
    toastEl.classList.remove('is-show');
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 1800);
  }

  /* ---------- 专属入口 ---------- */
  function initGate() {
    var s = DATA.shop;
    $('#gateLogo').innerHTML = icon('bowl', 38);
    $('#gateShop').textContent = s.name;
    $('#gateSub').textContent = s.tagline;
    $('#gateGuest').textContent = s.guest;

    var input = $('#codeInput');
    var box = $('#codeBox');
    var btn = $('#gateBtn');
    var hint = $('#gateHint');
    var cells = $$('.code-cell', box);
    var hintHtml = '演示邀请码：<b>' + esc(s.inviteCode) + '</b>';

    function paint() {
      var v = input.value;
      cells.forEach(function (c, i) {
        c.textContent = v[i] || '';
        c.classList.toggle('is-focus', i === v.length);
      });
      btn.classList.toggle('is-disabled', v.length < 4);
    }
    function tryEnter() {
      if (input.value.length < 4) { input.focus(); return; }
      if (input.value === s.inviteCode) {
        session.set('entered', 1);
        go('menu');
        return;
      }
      box.classList.remove('is-error');
      void box.offsetWidth;
      box.classList.add('is-error');
      hint.textContent = '邀请码不对，再问问主厨～';
      hint.classList.add('is-error');
      input.select();
    }
    input.addEventListener('input', function () {
      input.value = input.value.replace(/\D/g, '').slice(0, 4);
      box.classList.remove('is-error');
      hint.innerHTML = hintHtml;
      hint.classList.remove('is-error');
      paint();
    });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryEnter(); });
    box.addEventListener('click', function () { input.focus(); });
    btn.addEventListener('click', tryEnter);
    hint.innerHTML = hintHtml;
    paint();
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) input.focus();
  }

  /* ---------- 事件绑定 ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var val = el.getAttribute('data-val');

    switch (act) {
      case 'tab':
        go(el.getAttribute('data-tab'));
        break;
      case 'pickCat':
        scrollToCat(el.getAttribute('data-cat'));
        break;
      case 'openDish':
        openDetail(id);
        break;
      case 'quickAdd': {
        var d = dishById(id);
        if (d && !d.soldOut) addToCart(id, defaultChoices(d), 1);
        break;
      }
      case 'quickSub':
        quickSub(id);
        break;
      case 'pickSpec':
        if (!state.detail) break;
        state.detail.choices[+el.getAttribute('data-gi')] = val;
        renderDetail();
        break;
      case 'detailStep':
        if (!state.detail) break;
        state.detail.qty = Math.max(1, Math.min(20, state.detail.qty + (+el.getAttribute('data-delta'))));
        renderDetail();
        break;
      case 'addFromDetail': {
        var st = state.detail;
        if (!st) break;
        var dd = dishById(st.dishId);
        if (!dd || dd.soldOut) break;
        addToCart(st.dishId, st.choices, st.qty);
        closeSheet();
        toast('已加入购物车');
        break;
      }
      case 'openCart':
        openCart();
        break;
      case 'cartStep': {
        var key = el.getAttribute('data-key');
        var delta = +el.getAttribute('data-delta');
        var item = null;
        state.cart.forEach(function (c) { if (c.key === key) item = c; });
        if (item) setCartQty(key, item.qty + delta);
        break;
      }
      case 'clearCart':
        if (armTwice(el, 'clearCart', 'cart', '确认清空？')) clearCart();
        break;
      case 'closeSheet':
        closeSheet();
        break;
      case 'checkout':
        if (!cartCount()) { toast('先选点想吃的吧'); break; }
        closeSheet();
        go('checkout');
        break;
      case 'backToMenu':
        go('menu');
        break;
      case 'backToOrders':
        go('orders');
        break;
      case 'pickDineType':
        state.checkout.dineType = val;
        $$('[data-act="pickDineType"]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-val') === val); });
        break;
      case 'pickDineTime':
        state.checkout.dineTime = val;
        $$('[data-act="pickDineTime"]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-val') === val); });
        break;
      case 'toggleNote':
        toggleNoteChip(val, el);
        break;
      case 'submitOrder':
        submitOrder();
        break;
      case 'ordersTab':
        state.ordersTab = el.getAttribute('data-tab');
        renderOrders();
        break;
      case 'openOrder':
        state.currentOrderId = id;
        go('order-detail');
        break;
      case 'cancelOrder':
        cancelOrder(id, el);
        break;
      case 'reorder':
        reorder(id);
        break;
      case 'advanceOrder':
        advanceOrder(id);
        break;
      case 'resetDemo':
        store.remove('cart');
        store.remove('orders');
        store.remove('seq');
        session.remove('entered');
        location.reload();
        break;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'noteInput') state.checkout.note = e.target.value;
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });

  // 图片加载失败时退化成暖色占位，不出现破图
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    t.style.display = 'none';
    if (t.parentNode) t.parentNode.classList.add('img-fallback');
  }, true);

  /* ---------- 启动 ---------- */
  function init() {
    // 菜品被删掉后，购物车里对应的条目也要清掉
    state.cart = state.cart.filter(function (it) { return it.qty > 0 && !!dishById(it.dishId); });
    state.orders.forEach(function (o) { o.log = o.log || [{ status: o.status, at: o.createdAt }]; });

    $('#shopTitle').textContent = DATA.shop.name;
    ['capMore', 'capMore2'].forEach(function (id) { $('#' + id).innerHTML = icon('more', 18); });
    ['capTarget', 'capTarget2'].forEach(function (id) { $('#' + id).innerHTML = icon('target', 18); });
    $('#tabMenuIcon').innerHTML = icon('bowl', 24);
    $('#tabOrdersIcon').innerHTML = icon('receipt', 24);
    $('#cartIcon').innerHTML = icon('cart', 22);
    $('#backIcon1').innerHTML = icon('back', 22);
    $('#backIcon2').innerHTML = icon('back', 22);

    renderHero();
    renderFeatured();
    renderMenu();
    initGate();
    menuScroll.addEventListener('scroll', onMenuScroll, { passive: true });
    refreshCartUI();
    refreshTabBadge();
    go(session.get('entered') ? 'menu' : 'gate');
  }

  init();
})();
