/**
 * The Crush effect's processor (spec 8.8), as worklet source (fx.ts loads it with the Shifter's; no imports here, so a
 * test can run it): bits by rounding, rate by holding a sample.
 *
 * Item 166 ("High notes crackle"): a held sample adds tones at the hold rate less and plus each note, and they grow with
 * the note's pitch: at Lo-fi's 4.9 kHz they stand 24 dB under note 48 and 5 dB under note 91, and none is in tune. With
 * `split` (the Synth and the layers) only what lies under the hold rate / SPLIT_BELOW is held, and never less than what
 * lies under SPLIT_HZ, so a Rate turned down still crushes; the rest of the sound passes beside it. Low notes keep their
 * grit. Drums and bass are crushed whole, as before.
 */
export const SPLIT_BELOW = 11;
export const SPLIT_HZ = 450;

export const CRUSH_WORKLET = `class GbCrush extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "bits", defaultValue: 8, minValue: 1, maxValue: 16, automationRate: "k-rate" },
      { name: "rate", defaultValue: 8000, minValue: 100, maxValue: 96000, automationRate: "k-rate" },
      { name: "split", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" },
    ];
  }
  constructor() {
    super(); this.ph = 1; this.held = [0, 0]; this.done = false;
    // The low-pass of the split, one state per channel (a 12 dB per octave state-variable filter, Q 0.707).
    this.s1 = [0, 0]; this.s2 = [0, 0];
    // P9 review E1: the effect is freed: stop processing, so the processor can be collected.
    this.port.onmessage = () => { this.done = true; };
  }
  process(inputs, outputs, p) {
    if (this.done) return false;
    const inp = inputs[0], out = outputs[0];
    if (!inp || !inp.length) return true;
    const q = Math.pow(2, p.bits[0] - 1), step = p.rate[0] / sampleRate, split = p.split[0] > 0.5;
    const g = Math.tan(Math.PI * Math.min(0.45, Math.max(${SPLIT_HZ} / sampleRate, step / ${SPLIT_BELOW}))), a = 1 / (1 + g * (g + Math.SQRT2));
    for (let i = 0; i < out[0].length; i++) {
      this.ph += step;
      const take = this.ph >= 1;
      if (take) this.ph -= Math.floor(this.ph);
      for (let c = 0; c < out.length; c++) {
        const x = (inp[c] || inp[0])[i];
        let low = x;
        if (split) {
          const v3 = x - this.s2[c], v1 = a * (this.s1[c] + g * v3);
          low = this.s2[c] + g * v1;
          this.s1[c] = 2 * v1 - this.s1[c]; this.s2[c] = 2 * low - this.s2[c];
        }
        if (take) this.held[c] = Math.round(low * q) / q;
        out[c][i] = this.held[c] + (x - low);
      }
    }
    // In silence the filter's state would shrink for ever through numbers too small to be quick.
    for (let c = 0; c < 2; c++) if (Math.abs(this.s1[c]) + Math.abs(this.s2[c]) < 1e-12) this.s1[c] = this.s2[c] = 0;
    return true;
  }
}
registerProcessor("gb-crush", GbCrush);
`;
