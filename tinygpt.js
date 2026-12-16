'use strict';

// Lessons 10–14. The browser and Python examples use the same row-vector convention.
const TinyGPT = (() => {
  const softmax = typeof module === 'undefined' ? Bigram.softmax : require('./model.js').softmax;
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const sum = (row) => row.reduce((x, y) => x + y, 0);
  const add = (x, y) => x.map((v, i) => v + y[i]);
  const eps = 1e-5;

  function residual(skip, gain) {
    const x = [2, -1, 1, 0];
    const delta = x.map((v) => -0.5 * gain * v);
    const out = skip ? add(x, delta) : delta;
    // L = sum(output), so every component has this derivative.
    return { x, delta, out, grad: Number(skip) - 0.5 * gain };
  }
  function normalize(x) {
    const mean = sum(x) / x.length;
    const centered = x.map((v) => v - mean);
    const variance = sum(centered.map((v) => v * v)) / x.length;
    const scale = Math.sqrt(variance + eps);
    return { mean, variance, scale, out: centered.map((v) => v / scale) };
  }
  function feed(x, active) {
    const hidden = [...x, ...x.map((v) => -v)];
    const gated = hidden.map((v) => active ? Math.max(0, v) : v);
    const out = x.map((_, i) => gated[i] + gated[i + x.length] / 2);
    return { hidden, gated, out };
  }

  const vocab = [...'小猫兔吃鱼草'];
  const samples = ['小猫吃鱼', '小兔吃草'];
  const shapes = { token: [6,4], pos: [4,4], Q: [4,4], K: [4,4], V: [4,4], O: [4,4],
    up: [4,8], down: [8,4], read: [4,6] };
  function init(seed = 7) {
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647 - 0.5) * 0.8;
    }
    return Object.fromEntries(Object.entries(shapes).map(([name, [rows, cols]]) =>
      [name, range(rows, () => range(cols, rand))]));
  }
  function zeros() {
    return Object.fromEntries(Object.entries(shapes).map(([name, [rows, cols]]) =>
      [name, range(rows, () => Array(cols).fill(0))]));
  }

  // Each operation records its vector-Jacobian product only when gradients are requested.
  function forward(w, text, causal = true, grads = null) {
    const ids = [...text].map((c) => vocab.indexOf(c));
    if (!ids.length || ids.length > 4 || ids.includes(-1)) throw Error('Invalid example');
    const tape = [];
    const vec = (v) => ({ v, g: Array(v.length).fill(0) });
    function plus(a, b) {
      const y = vec(add(a.v, b.v));
      if (grads) tape.push(() => y.g.forEach((g, i) => {
        a.g[i] += g;
        b.g[i] += g;
      }));
      return y;
    }
    function norm(a) {
      const { scale, out } = normalize(a.v);
      const y = vec(out);
      if (grads) tape.push(() => {
        const gMean = sum(y.g) / out.length;
        const gProj = sum(out.map((v, i) => v * y.g[i])) / out.length;
        out.forEach((v, i) => { a.g[i] += (y.g[i] - gMean - v * gProj) / scale; });
      });
      return y;
    }
    function linear(a, name) {
      const W = w[name];
      const y = vec(range(W[0].length, (j) => sum(a.v.map((v, i) => v * W[i][j]))));
      if (grads) tape.push(() => a.v.forEach((v, i) => y.g.forEach((g, j) => {
        a.g[i] += g * W[i][j];
        grads[name][i][j] += g * v;
      })));
      return y;
    }
    function relu(a) {
      const y = vec(a.v.map((v) => Math.max(0, v)));
      if (grads) tape.push(() => a.v.forEach((v, i) => { if (v > 0) a.g[i] += y.g[i]; }));
      return y;
    }
    const x = ids.map((id, i) => vec(add(w.token[id], w.pos[i])));
    const z = x.map(norm);
    const [q, k, v] = ['Q','K','V'].map((name) => z.map((row) => linear(row, name)));
    const weights = [];
    const attn = q.map((query, i) => {
      const joined = vec([0, 0, 0, 0]);
      weights[i] = [0, 2].map((offset) => {
        const dims = [offset, offset + 1];
        const a = softmax(k.map((key, j) => causal && j > i ? -Infinity :
          sum(dims.map((d) => query.v[d] * key.v[d])) / Math.sqrt(2)));
        for (const d of dims) joined.v[d] = sum(a.map((p, j) => p * v[j].v[d]));
        if (grads) tape.push(() => a.forEach((p, j) => {
          const ds = p * sum(dims.map((d) => joined.g[d] * (v[j].v[d] - joined.v[d]))) / Math.sqrt(2);
          for (const d of dims) {
            v[j].g[d] += p * joined.g[d];
            query.g[d] += ds * k[j].v[d];
            k[j].g[d] += ds * query.v[d];
          }
        }));
        return a;
      });
      return linear(joined, 'O');
    });
    const h = x.map((row, i) => plus(row, attn[i]));
    const ff = h.map((row) => linear(relu(linear(norm(row), 'up')), 'down'));
    const out = h.map((row, i) => plus(row, ff[i]));
    const logits = out.map((row) => linear(norm(row), 'read'));
    const probs = logits.map((row) => softmax(row.v));
    function backward(targets) {
      logits.forEach((row, i) => probs[i].forEach((p, j) => {
        row.g[j] = (p - Number(targets[i] === j)) / (targets.length * samples.length);
      }));
      for (let i = tape.length - 1; i >= 0; i--) tape[i]();
      x.forEach((row, i) => row.g.forEach((g, j) => {
        grads.token[ids[i]][j] += g;
        grads.pos[i][j] += g;
      }));
    }
    const rows = (xs) => xs.map((row) => row.v);
    return { x: rows(x), attn: rows(attn), h: rows(h), ff: rows(ff), out: rows(out), weights, probs, backward };
  }
  function compare(w, causal) {
    const a = forward(w, '小猫吃鱼', causal);
    const b = forward(w, '小猫吃草', causal);
    const rowDeltas = a.out.slice(0, 3).map((row, i) =>
      Math.max(...row.map((v, j) => Math.abs(v - b.out[i][j]))));
    const delta = Math.max(...rowDeltas);
    return { a, b, delta, maxRow: rowDeltas.indexOf(delta) };
  }
  function batch(w, grads = null) {
    const probs = [];
    let loss = 0;
    for (const s of samples) {
      const targets = [...s.slice(1)].map((c) => vocab.indexOf(c));
      const run = forward(w, s.slice(0, -1), true, grads);
      probs.push(run.probs[2]);
      targets.forEach((j, i) => { loss -= Math.log(run.probs[i][j]) / (samples.length * targets.length); });
      if (grads) run.backward(targets);
    }
    return { probs, loss };
  }
  // Resume from a mutable copy of the saved weights when supplied.
  function train(steps, lr = 0.15, w = init()) {
    const history = [];
    for (let step = 0; step < steps; step++) {
      const g = zeros();
      history.push(batch(w, g));
      for (const name of Object.keys(w)) w[name].forEach((row, i) =>
        row.forEach((_, j) => { row[j] -= lr * g[name][i][j]; }));
    }
    history.push(batch(w));
    return { w, history };
  }
  return { residual, normalize, feed, vocab, samples, init, zeros, forward, compare, batch, train };
})();
if (typeof module !== 'undefined') module.exports = TinyGPT;
