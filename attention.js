'use strict';

// X contains four hand-chosen features. The fixed Q, K and V projections
// below are intentionally small enough to reproduce with a pencil.
const Attention = (() => {
  const vectors = {
    小: [0.5, 0, 0, 0],
    猫: [1, 2, 1, 0],
    兔: [1, 2, 0, 1],
    爱: [0.5, 0, 0, 0],
    吃: [2, 0.5, 0, 0],
    鱼: [1, 2, 1, 0],
    草: [1, 2, 0, 1],
  };
  const normalize = typeof module === 'undefined' ? Bigram.softmax : require('./model.js').softmax;
  function run(sentence, masked = true, strength = 2) {
    const X = [...sentence].map((char) => vectors[char]);
    const Q = X.map(([q], i) => [sentence[i] === '吃' ? strength : q, 0]);
    const K = X.map(([, k]) => [k, 0]);
    const V = X.map(([, , a, b]) => [a, b]);
    const scores = Q.map(([a, b], i) =>
      K.map(([x, y], j) => (masked && j > i ? -Infinity : (a * x + b * y) / Math.sqrt(2))),
    );
    const weights = scores.map((row) => normalize(row));
    const out = weights.map((row) => [0, 1].map((d) => row.reduce((s, p, j) => s + p * V[j][d], 0)));
    const predictions = out.map((row) => normalize(row.map((v) => 3 * v)));
    return { Q, K, V, scores, weights, out, predictions };
  }
  function compare(animal, masked) {
    const rows = ['鱼', '草'].map((end) => run('小' + animal + '爱吃' + end, masked));
    const delta = Math.max(
      ...rows[0].out.slice(0, 4).flatMap((row, i) => row.map((v, d) => Math.abs(v - rows[1].out[i][d]))),
    );
    return { rows, delta };
  }
  return { run, compare };
})();

const attentionLesson = {
  name: '单头自注意力',
  icon: 'focus',
  time: 45,
  title: '让模型看见前文',
  brief: '同样是「吃」，前面的小动物会改变预测吗？',
  core: '自注意力让每个位置从同一段文字里选择信息。先算相关程度，再决定各取多少。',
  guide: [
    [
      '从查一个字到看一串字',
      '“小猫爱吃”和“小兔爱吃”都以“吃”结尾。只看最后一个字的 Bigram 会查同一行。现在让“吃”去读前面的字，用上下文区分这两道题。这里只比较“鱼”和“草”两个候选。',
      '输入 X 的形状   4 个位置 × 4 个特征',
    ],
    [
      'Q、K、V 各做什么？',
      '每个字通过三次线性变换得到查询 Q、键 K、值 V。当前位置用自己的 Q 和各位置的 K 做点积，得到分数。真正相加的是 V。这里“猫”和“兔”的键相同，所以分到的注意力一样，但带回的值不同。',
      'Q = X Wq      K = X Wk      V = X Wv\nQ、K、V 各为 [4, 2]，单头维度 d = 2',
    ],
    [
      '从分数到上下文向量',
      '把点积除以 √d，防止维度增大时分数过大。逐行 softmax 后，每行的权重和是 1。用这一行去加权汇总各个 V，得到当前位置的输出。最后的二选一预测再单独计算，所以注意力权重和答案概率是两个不同的数字。',
      'A = softmax(Q Kᵀ / √2 + M)    [4, 4]\nH = A V    [4, 2]\n本例的二选一概率 = softmax(3 × H[吃])',
    ],
    [
      '怎么保证看不到答案？',
      '训练时，整句通常一次送入模型。但预测“吃”后面的字时，不能偷看后面的“鱼”。因果遮罩把所有未来位置的分数设为负无穷，softmax 后这些位置的权重就是 0。检查方法是只换句尾，比较它之前的每个位置。',
      'M[i,j] = 0     当 j ≤ i\nM[i,j] = −∞    当 j > i\n测试时固定参数，关闭 dropout。',
    ],
    [
      '哪些是我们手动设置的？',
      '为了能手算，本课固定了特征、投影和输出层，不需要训练。没有位置编码、残差或多头。这组数只演示计算方法，模型还没有从语料中学会动物的饮食。',
      '下一课   拼接两个注意力头，再做一次反向传播',
    ],
  ],
  codeInfo: '四个字，每个字四个特征。用矩阵乘法得到两维的 Q、K、V，最后用断言做一次遮罩对照。只用 CPU。',
  code: `import math
import torch

# 依次为查询特征、键特征、偏向鱼、偏向草
features = {
    "小": [.5, 0, 0, 0], "猫": [1, 2, 1, 0],
    "兔": [1, 2, 0, 1],  "爱": [.5, 0, 0, 0],
    "吃": [2, .5, 0, 0], "鱼": [1, 2, 1, 0],
    "草": [1, 2, 0, 1],
}
Wq = torch.tensor([[1., 0], [0, 0], [0, 0], [0, 0]])
Wk = torch.tensor([[0., 0], [1, 0], [0, 0], [0, 0]])
Wv = torch.eye(4)[:, 2:]

def attend(text, causal=True, strength=2.0):
    x = torch.tensor([features[c] for c in text], dtype=torch.float32)
    x[text.index("吃"), 0] = strength
    q, k, v = x @ Wq, x @ Wk, x @ Wv
    score = (q @ k.T) / math.sqrt(q.size(-1))
    if causal:
        future = torch.ones_like(score, dtype=torch.bool).triu(1)
        score = score.masked_fill(future, -torch.inf)
    a = score.softmax(dim=-1)
    return a, a @ v

for text in ["小猫爱吃", "小兔爱吃"]:
    a, h = attend(text)
    print(text, "最后一行权重", a[-1])
    print("鱼和草的概率", (3 * h[-1]).softmax(dim=-1))

# 只换最后一个字，比较它前面所有位置
for causal in [True, False]:
    a, x = attend("小猫爱吃鱼", causal)
    _, y = attend("小猫爱吃草", causal)
    delta = (x[:-1] - y[:-1]).abs().max().item()
    print("开遮罩" if causal else "关遮罩", delta)
    if causal:
        assert delta < 1e-6
    else:
        assert delta > 1e-3`,
  challenge:
    '先写出 Q、K、V 和权重矩阵 A 的形状。把 strength 从 2 改到 0，对照网页上的四个权重。再尝试自己用 torch.tril 构造可见区域。',
  quiz: [
    [
      '把“小猫爱吃”改成“小兔爱吃”。本例中，“吃”对第二个字的注意力权重没变，预测为什么变了？',
      ['因为最后一个字变了', '因为两个字的 V 不同', '因为扩大了词表'],
      1,
      '“猫”和“兔”的 K 相同，匹配分数相同，但带回的 V 分别偏向鱼和草。',
    ],
    [
      '4 个位置，每个 Q 和 K 都有 2 个分量。Q 乘 K 的转置后，形状是什么？',
      ['4 × 2', '2 × 2', '4 × 4'],
      2,
      '每个查询都要与四个键比较，因此每行有四个分数，一共有四行。',
    ],
    [
      '只改最后一个字。打开因果遮罩，固定参数并关闭随机性，前面位置的输出应该怎样？',
      ['在数值误差内保持不变', '都变为零', '最后一个字之前的位置都变了'],
      0,
      '未来位置的注意力权重为零，前面的查询无法读到被替换的值。',
    ],
  ],
};
if (typeof module !== 'undefined') module.exports = { Attention, attentionLesson };
