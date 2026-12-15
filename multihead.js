'use strict';

// One sample, two heads. Each head projects the same four input features.
// The output projection doubles as the four-way classifier in this toy task.
const MultiHead = (() => {
  const softmax = typeof module === 'undefined' ? Bigram.softmax : require('./model.js').softmax;
  const features = {
    小: [0, 0, 0, 0], 猫: [1, 0, 0, 0], 兔: [0, 1, 0, 0],
    吃: [0, 0, 1, 0], 喝: [0, 0, 0, 1], 完: [0.25, 0.25, 0.25, 0.25],
  };
  const labels = ['鱼', '草', '奶', '水'];
  const pairs = [[0, 2], [1, 2], [0, 3], [1, 3]];

  function project(X, offset) {
    const V = X.map((x) => x.slice(offset, offset + 2));
    const Q = V.map(([u, v]) => [4 * (u + v), 0]);
    const K = V.map(([u, v]) => [2 * (u + v), 0]);
    const weights = Q.map(([q], i) =>
      softmax(K.map(([k], j) => (j > i ? -Infinity : (q * k) / Math.sqrt(2)))),
    );
    const out = weights.map((row) => [0, 1].map((d) => row.reduce((v, p, j) => v + p * V[j][d], 0)));
    return { Q, K, V, weights, out };
  }

  function run(text, keep = [true, true]) {
    const X = [...text].map((c) => features[c]);
    const heads = [project(X, 0), project(X, 2)];
    const joined = X.map((_, i) => heads.flatMap((head, h) => (keep[h] ? head.out[i] : [0, 0])));
    const logits = joined.map((row) => pairs.map(([a, b]) => 3 * (row[a] + row[b])));
    const probs = softmax(logits[logits.length - 1]);
    return { heads, joined, logits, probs };
  }
  return { run, labels, pairs };
})();

const multiHeadLesson = {
  name: '多头自注意力',
  icon: 'layers',
  time: 40,
  title: '两个头，各看哪里？',
  brief: '给「小猫吃完」补一个字，再看看少了一个头会怎样。',
  core: '让两个注意力头分别读取同一句话，再把各自带回的信息拼在一起。',
  guide: [
    [
      '同一个“完”，问两个问题',
      '第 8 课只算一组注意力。这次从同一份输入 X 得到两套 Q、K、V。我们手动让 A 头侧重动物，B 头侧重动作。换成真实模型，投影参数由训练得到，多个头可能学到相近的规律。',
      '忽略批次维度，X 为 [4 个字, 4 个特征]。\n每头的 Q、K、V 都是 [4, 2]。',
    ],
    [
      '每个头独立分配自己的 100%',
      '两个头各算一张 4 × 4 的表，分别做因果遮罩和逐行 softmax。网页只展示最后一行。A 头里“完”的 Q 是 [2, 0]，“猫”的 K 是 [2, 0]，它们的分数是 4 除以 √2。B 头对“吃”做同样的计算。',
      'Aᵢ = softmax(Qᵢ Kᵢᵀ / √2 + M)\nHᵢ = Aᵢ Vᵢ      [4, 2]',
    ],
    [
      '为什么改了字，权重条却没动？',
      '在 B 头里，“吃”和“喝”的 K 都是 [2, 0]，但 V 分别是 [1, 0] 和 [0, 1]。同样多的注意力带回了不同的内容。A 头对这两个字的 K 和 V 都相同，所以它的输出不变。',
      '只把“吃”改成“喝”\nB 头的两个输出分量对调，A 头保持不变。',
    ],
    [
      '拼接保留信息，投影组合信息',
      '按特征维拼接，四个字仍占四行，每一行从两个分量变为四个。这里用一个固定的输出矩阵直接给四个候选字打分。例如“奶”取猫和喝两个分量。一般的 GPT 还会继续处理这些特征，最后才映射到词表。',
      'H = concat(Hₐ, Hᵦ)      [4, 4]\nY = H Wₒ                 [4, 4]\n奶的分数 = 3 × (猫分量 + 喝分量)',
    ],
    [
      '关掉一个头，保留其余条件',
      '把某个头的输出置零，其他参数都不动，这叫消融实验。关掉 A 头，模型仍能区分吃和喝，却分不清谁在吃或喝。两个头都关时输出全为 0，四个候选均分概率。这个结论只适用于本例的无偏置输出层。',
      '拓展到第二周的配置\n模型宽度 256，均分给 4 个头，每头 64 维。',
    ],
  ],
  codeInfo: '用 CPU 手写两个注意力头。先复现网页，再反传一次，检查哪些参数收到了梯度。',
  code: `import math
import torch
import torch.nn.functional as F

torch.set_printoptions(precision=4, sci_mode=False)
features = {
    "小": [0, 0, 0, 0], "猫": [1, 0, 0, 0], "兔": [0, 1, 0, 0],
    "吃": [0, 0, 1, 0], "喝": [0, 0, 0, 1], "完": [.25] * 4,
}

# 两列属于一个头。每个投影都可以训练。
basis = torch.tensor([[1., 0, 0, 0], [1., 0, 0, 0],
                      [0, 0, 1., 0], [0, 0, 1., 0]])
Wq = (4 * basis).requires_grad_()
Wk = (2 * basis).requires_grad_()
Wv = torch.eye(4, requires_grad=True)
# 列的顺序为鱼、草、奶、水
Wo = (3 * torch.tensor([[1., 0, 1, 0], [0, 1, 0, 1],
                        [1., 1, 0, 0], [0, 0, 1., 1]])).requires_grad_()

def forward(text, keep=(1, 1)):
    x = torch.tensor([features[c] for c in text], dtype=torch.float32)
    t = len(text)
    def split(w):
        return (x @ w).reshape(t, 2, 2).transpose(0, 1)

    q, k, v = [split(w) for w in (Wq, Wk, Wv)]  # [头, 位置, 每头维度]
    scores = q @ k.transpose(-2, -1) / math.sqrt(q.size(-1))
    future = torch.ones(t, t, dtype=torch.bool).triu(1)
    weights = scores.masked_fill(future, -torch.inf).softmax(-1)
    heads = (weights @ v) * x.new_tensor(keep).view(2, 1, 1)
    joined = heads.transpose(0, 1).reshape(t, 4)
    return joined @ Wo, weights, joined

text = "小猫吃完"
for keep in [(1, 1), (0, 1), (1, 0), (0, 0)]:
    scores, weights, joined = forward(text, keep)
    print(keep, joined[-1].detach(), scores[-1].softmax(-1).detach())

# 换末字，前面的输出保持不变
y, weights, _ = forward(text)
other, _, _ = forward(text[:-1] + "喝")
assert torch.allclose(y[:-1], other[:-1])
print("两个头的最后一行", weights[:, -1].detach())

# 目标为鱼。一次反传只算梯度，尚未更新权重。
loss = F.cross_entropy(y[-1:], torch.tensor([0]))
loss.backward()
for name, w in zip(["Q", "K", "V", "O"], [Wq, Wk, Wv, Wo]):
    print(name, "梯度范数", w.grad.norm().item())`,
  challenge: '把 text 改为“小兔喝完”，把目标标签从 0（鱼）改为 3（水）。先猜关掉 B 头时哪两个字会并列，再看打印结果。用第 4 课的方法更新一次参数，比较更新前后的损失。',
  quiz: [
    ['只把“吃”换成“喝”。B 头的注意力权重不变，为什么最后的预测会变？',
      ['因为多了一个位置', '因为两个字的值向量不同', '因为关掉了因果遮罩'], 1,
      '本例中动作的键相同，值向量不同。B 头带回的两个分量因此对调。'],
    ['4 个位置，两个头各输出 [4, 2]。沿特征维拼接后，得到什么形状？',
      ['[8, 2]', '[4, 2]', '[4, 4]'], 2,
      '保留四个位置。每个位置把两组各两个分量并排放在一起，得到四个分量。'],
    ['输入“小兔喝完”，把 B 头的输出置零。哪两个候选并列第一？',
      ['草和水', '奶和水', '鱼和奶'], 0,
      'A 头保留了兔的线索。B 头不再区分吃和喝，所以兔对应的草和水并列。'],
  ],
};
if (typeof module !== 'undefined') module.exports = { MultiHead, multiHeadLesson };
