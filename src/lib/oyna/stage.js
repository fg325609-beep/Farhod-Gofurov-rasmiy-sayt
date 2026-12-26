// Sahifadagi komponentlar bino bilan shu kichik «pult» orqali gaplashadi.
// Dvigatel hali yuklanmagan boʻlsa, buyruqlar eslab qolinadi.
export const stage = {
  engine: null,
  power: false,
  // Foydalanuvchi kalitni oʻzi bosganmi — bosgan boʻlsa, avtomatik yoqmaymiz.
  chosen: false,
  cfg: { naqsh: 'atlas', rang: 'firuza', tezlik: 1, oyna: 'brauzer' },
  text: '',
  idle: ['SALOM'],
  listeners: new Set(),

  attach(engine) {
    this.engine = engine;
    if (!engine) return;
    Object.assign(engine.cfg, this.cfg);
    engine.idle = this.idle;
    engine.say(this.text);
    engine.setPower(this.power);
  },
  setPower(on) {
    this.power = on;
    this.engine?.setPower(on);
    this.listeners.forEach((f) => f());
  },
  setCfg(patch) {
    Object.assign(this.cfg, patch);
    if (this.engine) Object.assign(this.engine.cfg, patch);
  },
  say(text) {
    this.text = text;
    this.engine?.say(text);
  },
  setIdle(list) {
    this.idle = list;
    if (this.engine) this.engine.idle = list;
  },
  wave() {
    const e = this.engine;
    if (!e) return;
    e.ripples.push({ x: 20, y: 11, t: e.now });
  },
  subscribe(f) {
    stage.listeners.add(f);
    return () => stage.listeners.delete(f);
  },
};
