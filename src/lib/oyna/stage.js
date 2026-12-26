// Sahifadagi komponentlar suratlar bilan shu kichik «pult» orqali gaplashadi.
// Dvigatel hali yuklanmagan boʻlsa, buyruqlar eslab qolinadi.
export const stage = {
  engine: null,
  power: false,
  // Foydalanuvchi kalitni oʻzi bosganmi — bosgan boʻlsa, avtomatik yoqmaymiz.
  chosen: false,
  text: '',
  idle: ['SALOM'],
  // Klaviatura sahnasi: bosilgan tugma kodi (KeyA, Digit1 …)
  keys: new Set(),
  typing: false,
  listeners: new Set(),

  attach(engine) {
    this.engine = engine;
    if (!engine) return;
    engine.idle = this.idle;
    engine.text = this.text;
    if (this.power) engine.setPower(true);
  },
  setPower(on) {
    this.power = on;
    this.engine?.setPower(on);
    this.emit();
  },
  toggle() {
    this.chosen = true;
    this.setPower(!this.power);
  },
  say(text) {
    this.text = text;
    if (this.engine) this.engine.text = text;
    this.emit();
  },
  setIdle(list) {
    this.idle = list;
    if (this.engine) this.engine.idle = list;
  },
  press(code) {
    this.keys.forEach((f) => f(code));
  },
  onKey(f) {
    stage.keys.add(f);
    return () => stage.keys.delete(f);
  },
  emit() {
    this.listeners.forEach((f) => f());
  },
  subscribe(f) {
    stage.listeners.add(f);
    return () => stage.listeners.delete(f);
  },
};
