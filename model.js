'use strict';
// The same fixed batch and mean cross-entropy as the PyTorch example.
const Bigram = (() => {
  const chars = [...'我想学训练'];
  const train = [0, 1, 2, 3, 4],
    valid = [0, 1, 3, 4];
  function tokenize(text) {
    const tokens = [...text],
      vocab = [...new Set(tokens)];
    return { tokens, vocab, ids: tokens.map((ch) => vocab.indexOf(ch)) };
  }
  function softmax(row, temperature = 1) {
    const max = Math.max(...row);
    const exp = row.map((x) => Math.exp((x - max) / temperature));
    const sum = exp.reduce((a, b) => a + b, 0);
    return exp.map((v) => v / sum);
  }
  function loss(weights, seq) {
    let sum = 0;
    for (let i = 0; i < seq.length - 1; i++) {
      sum -= Math.log(softmax(weights[seq[i]])[seq[i + 1]]);
    }
    return sum / (seq.length - 1);
  }
  function gradient(row, target) {
    return softmax(row).map((p, i) => p - Number(i === target));
  }
  function step(weights, lr) {
    const out = weights.map((row) => row.slice());
    for (let i = 0; i < train.length - 1; i++) {
      const x = train[i],
        y = train[i + 1];
      gradient(weights[x], y).forEach((g, j) => {
        out[x][j] -= (lr * g) / (train.length - 1);
      });
    }
    return out;
  }
  function history(lr, count = 100) {
    let weights = chars.map(() => chars.map(() => 0));
    const frames = [];
    for (let i = 0; i <= count; i++) {
      frames.push({ weights, train: loss(weights, train), valid: loss(weights, valid) });
      if (i < count) weights = step(weights, lr);
    }
    return frames;
  }
  function sample(row, temperature, random = Math.random) {
    let u = random();
    const prob = softmax(row, temperature);
    for (let i = 0; i < prob.length; i++) {
      u -= prob[i];
      if (u < 0) return i;
    }
    return row.length - 1;
  }
  return { chars, train, valid, tokenize, softmax, loss, gradient, step, history, sample };
})();
if (typeof module !== 'undefined') module.exports = Bigram;
