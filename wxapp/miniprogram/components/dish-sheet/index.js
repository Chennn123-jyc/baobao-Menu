const { money, defaultChoices } = require("../../utils/index.js");

function buildGroups(dish, choices) {
  return ((dish && dish.specs) || []).map((g, gi) => ({
    name: g.name,
    choices: g.choices.map((c) => ({ val: c, on: choices[gi] === c })),
  }));
}

Component({
  properties: {
    show: { type: Boolean, value: false },
    dish: { type: Object, value: null },
  },

  data: {
    choices: [],
    groups: [],
    qty: 1,
    totalText: "",
  },

  observers: {
    dish(dish) {
      if (!dish) return;
      const choices = defaultChoices(dish);
      this.setData({
        choices: choices,
        groups: buildGroups(dish, choices),
        qty: 1,
        totalText: money(dish.price),
      });
    },
  },

  methods: {
    pickSpec(e) {
      const dataset = e.currentTarget.dataset;
      const dish = this.data.dish;
      const choices = this.data.choices.slice();
      choices[dataset.gi] = dataset.val;
      this.setData({ choices: choices, groups: buildGroups(dish, choices) });
    },

    step(e) {
      const qty = Math.max(1, Math.min(20, this.data.qty + Number(e.currentTarget.dataset.delta)));
      this.setData({ qty: qty, totalText: money(this.data.dish.price * qty) });
    },

    add() {
      const dish = this.data.dish;
      if (!dish || dish.soldOut) return;
      this.triggerEvent("add", { dishId: dish._id, choices: this.data.choices, qty: this.data.qty });
    },

    close() {
      this.triggerEvent("close");
    },
  },
});
