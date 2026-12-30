Component({
  properties: {
    show: { type: Boolean, value: false },
    cart: { type: Array, value: [] },
    count: { type: Number, value: 0 },
  },

  data: {
    armed: false,
  },

  methods: {
    step(e) {
      const dataset = e.currentTarget.dataset;
      this.triggerEvent("step", { key: dataset.key, delta: Number(dataset.delta) });
    },

    /* 清空是破坏性操作，点两次才真清 */
    tapClear() {
      if (this.data.armed) {
        this.disarm();
        this.triggerEvent("clear");
        return;
      }
      this.setData({ armed: true });
      this.timer = setTimeout(() => this.setData({ armed: false }), 3000);
    },

    disarm() {
      clearTimeout(this.timer);
      this.setData({ armed: false });
    },

    close() {
      this.triggerEvent("close");
    },
  },

  detached() {
    clearTimeout(this.timer);
  },
});
