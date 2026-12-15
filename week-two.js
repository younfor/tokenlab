'use strict';

const blockCode = `import math
import torch
import torch.nn.functional as F

torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)
vocab = "小猫兔吃鱼草"
seed = 7

# 让网页与 Python 从同一组小数开始
def rand():
    global seed
    seed = (seed * 16807) % 2147483647
    return (seed / 2147483647 - 0.5) * 0.8

def weight(rows, cols):
    data = [[rand() for _ in range(cols)] for _ in range(rows)]
    return torch.nn.Parameter(torch.tensor(data))

E, P = weight(6, 4), weight(4, 4)
Wq, Wk, Wv, Wo = [weight(4, 4) for _ in range(4)]
up, down = weight(4, 8), weight(8, 4)
reader = weight(4, 6)
params = [E, P, Wq, Wk, Wv, Wo, up, down, reader]

def ids(text):
    return torch.tensor([vocab.index(c) for c in text])

def norm(x):
    return F.layer_norm(x, (4,), eps=1e-5)

def block(text, causal=True):
    t = len(text)
    x = E[ids(text)] + P[:t]
    z = norm(x)

    def split(w):
        return (z @ w).reshape(t, 2, 2).transpose(0, 1)

    q, k, v = [split(w) for w in (Wq, Wk, Wv)]
    scores = q @ k.transpose(-2, -1) / math.sqrt(2)
    if causal:
        future = torch.ones(t, t, dtype=torch.bool).triu(1)
        scores = scores.masked_fill(future, -torch.inf)
    a = scores.softmax(-1)
    joined = (a @ v).transpose(0, 1).reshape(t, 4)
    h = x + joined @ Wo
    y = h + F.relu(norm(h) @ up) @ down
    return x, h, y, a
`;

const weekTwo = [
  {
    name: '残差连接', icon: 'split', time: 30,
    title: '给输入留一条路',
    brief: '子层只输出改动量。关掉它，原来的信息还在吗？',
    core: '从“吃”的四个特征出发，分别追踪前向的数值和反向的梯度。',
    guide: [
      ['把更新加回原处', '假设“吃”的向量是 [2, −1, 1, 0]。让一个简化子层把每一项乘以 −0.5。第一项得到 −1，加回原来的 2，输出就是 1。这里的乘法只是为了手算，实际子层可以是注意力或前馈网络。', 'F(x) = −0.5 x\ny = x + α F(x)'],
      ['沿哪一维加？', '逐位置、逐分量相加。两个分支输出的形状要相同。第 9 课先把两组特征拼接，再用输出投影回到模型宽度，恰好可以和输入相加。', '[4 个位置, 4 个特征] + [4, 4] = [4, 4]'],
      ['把子层调成零', '将系数 α 调到 0，保留直连时，输入会原样抵达输出。断开直连且子层为零，信息就没有路可走。这里的 α 是实验旋钮。', 'α = 0 时，保留直连得到 x，断开直连得到 0。'],
      ['反向也有两条路', '将四个输出相加作为标量 L。直连贡献 1，子层贡献 −0.5α。两项也可能刚好抵消，所以残差连接不能保证任何情况下都有非零梯度。', '有直连时，∂L/∂xᵢ = 1 − 0.5α\n没有直连时，∂L/∂xᵢ = −0.5α'],
    ],
    codeInfo: '对同一个输入跑六次前向和反传。把第一项的梯度与网页对照。',
    code: `import torch

for skip in [True, False]:
    for gain in [0., 1., 2.]:
        x = torch.tensor([2., -1., 1., 0.], requires_grad=True)
        delta = -0.5 * gain * x
        y = x + delta if skip else delta
        y.sum().backward()
        print(skip, gain, y.detach(), x.grad)
        expected = float(skip) - 0.5 * gain
        assert torch.allclose(x.grad, torch.full_like(x, expected))`,
    challenge: '保留直连，把系数改成 2。先写下输出和梯度，再运行脚本。为什么两条路都通，结果却是零？',
    quiz: [
      ['输入第一项为 2，子层改动量为 −1。带直连的输出是多少？', ['−1', '1', '3'], 1, '残差加法把原值和改动量相加，2 + (−1) = 1。'],
      ['输入宽度为 4，子层输出宽度为 8。想做逐项残差相加，应该怎样做？', ['把两行拼成 12 维', '改变批次大小', '先把子层输出投影回 4 维'], 2, '只有对齐特征维，才可以把对应分量一一相加。'],
      ['本例中 α 为 0，保留直连，L 是四个输出之和。每项输入梯度是多少？', ['1', '0', '−0.5'], 0, '此时 y 等于 x，每项对总和的导数都是 1。'],
    ],
  },
  {
    name: '层归一化', icon: 'slope', time: 35,
    title: '整体加 10，会变吗？',
    brief: '在同一个字的四个特征里，找到平均值和波动幅度。',
    core: 'LayerNorm 在每个位置的特征维上计算，先减均值，再除以带保护项的标准差。',
    guide: [
      ['只看当前位置', '一句话有四个字，每字有四个特征。把“吃”的四个数单独拿出来。这里只对它们求均值，不混入旁边的字，也不混入其他句子。', 'x = [1, 2, 3, 4]\nμ = (1 + 2 + 3 + 4) / 4 = 2.5'],
      ['把中心挪到零', '减去均值后，四个数变成 −1.5、−0.5、0.5、1.5。它们的平方和是 5。这里用特征个数 4 作分母，方差为 1.25。', 'v = mean((x − μ)²)\nz = (x − μ) / √(v + ε)'],
      ['为什么平移后不变？', '每一项都加 10，均值也加 10，相减时刚好抵消。若全部乘以正数，分子和标准差也会一起缩放。加了 ε，后一种情况通常只是近似不变。', 'LN(x + 10) = LN(x)\nε = 0.00001'],
      ['所有特征都一样时', '这时方差是零，保护项 ε 让分母仍大于零。网页和后两课都省略可训练的缩放与偏移。加入它们后，常数输入的输出会等于偏移向量。', '标准化结果 z = [0, 0, 0, 0]\n带仿射参数的输出 = γ ⊙ z + β'],
    ],
    codeInfo: '用手写公式与 PyTorch 对拍。观察输入整体平移和方差为零这两种情况。',
    code: `import torch
import torch.nn.functional as F

x = torch.tensor([[1., 2., 3., 4.],
                  [11., 12., 13., 14.],
                  [3., 3., 3., 3.]], dtype=torch.float64)
mu = x.mean(dim=-1, keepdim=True)
var = ((x - mu) ** 2).mean(dim=-1, keepdim=True)
z = (x - mu) / torch.sqrt(var + 1e-5)
print("均值", mu, "方差", var, "输出", z)
assert torch.allclose(z, F.layer_norm(x, (4,), eps=1e-5))
assert torch.allclose(z[0], z[1])
assert torch.isfinite(z).all() and z[2].abs().max() == 0`,
    challenge: '先注释掉最后一行断言，把第三行换成 4 个相差很小的数。将公式和 layer_norm 里的 ε 一起从 0.00001 调到 0.1，比较输出。',
    quiz: [
      ['输入形状是 [2 条句子, 4 个位置, 8 个特征]。LayerNorm(8) 对哪组数求均值？', ['每个位置自己的 8 个特征', '句子里的 4 个位置', '整个批次所有数字'], 0, '最后一维的 8 个特征构成一组，一共会得到 8 组统计量。'],
      ['四个特征都加 10，标准化结果会怎样？', ['都加 10', '保持不变', '全部变成 0'], 1, '均值也加 10，中心化后的数和方差都没变。'],
      ['四个数全相等，省略仿射参数，ε 大于零。输出是什么？', ['四个 1', '无穷大', '四个 0'], 2, '分子是零，分母是 ε 的平方根。'],
    ],
  },
  {
    name: '前馈网络', icon: 'blocks', time: 35,
    title: '先展开，再压回去',
    brief: '让同一个字走过两次投影，看看 ReLU 改变了哪几项。',
    core: '前馈网络在各个位置独立运行，所有位置共用一套参数。',
    guide: [
      ['为什么先变宽？', '先用一组权重把四维输入投影到八维，给中间特征更多组合空间。本例特意选了单位矩阵和它的相反数，让每个输入分量都有一正一反两条路径。', 'x = [2, −1, 1, −2]\nx W₁ = [x, −x]      [4] × [4, 8]'],
      ['负数去了哪里？', 'ReLU 对每一项取它和 0 中更大的数。第一条路被截为零时，另一条路可能仍带着相反数。输入第二项为 −1，第六个中间分量就会保留 1。', 'ReLU(t) = max(0, t)\n[2, 0, 1, 0, 0, 1, 0, 2]'],
      ['第二次投影', '把前四项与后四项的一半相加，输出恢复到四维。关闭激活，两次线性映射可以相乘合成一次。开启激活后，正负输入会走不同路径。', 'FFN(x) = ReLU(x W₁) W₂\nW₂ 的形状是 [8, 4]'],
      ['哪个模块会读取别的字？', '前馈网络的每一行只读取自己。注意力先在不同位置间传递信息，前馈网络再加工每个位置已经得到的特征。真实模型也可选用其他激活函数和门控结构。', '[位置数, 4] → [位置数, 8] → [位置数, 4]'],
    ],
    codeInfo: '构造两张能手算的矩阵。关掉 ReLU，验证两次线性投影等价于一次。',
    code: `import torch

x = torch.tensor([[2., -1., 1., -2.], [-2., 1., -1., 2.]])
I = torch.eye(4)
up = torch.cat([I, -I], dim=1)
down = torch.cat([I, 0.5 * I], dim=0)
h = x @ up
y = torch.relu(h) @ down
print("展开", h, "激活", torch.relu(h), "输出", y)
assert torch.allclose(h @ down, x @ (up @ down))
assert not torch.allclose(y[0], -y[1])
assert torch.allclose(y[:1], torch.relu(x[:1] @ up) @ down)`,
    challenge: '把第二个投影里的 0.5 改成 1。再给输入取反。两次输出为什么相同？',
    quiz: [
      ['输入有 3 个位置，每个位置 4 维。第一层权重为 [4, 8]，中间形状是多少？', ['[8, 3]', '[3, 8]', '[3, 4]'], 1, '只改变特征维，三个位置仍是三行。'],
      ['两个无偏置线性层之间去掉激活后，会怎样？', ['等价于一次线性变换', '不再有参数', '各位置自动互相读取'], 0, '矩阵乘法满足结合律，可以先把两张权重矩阵相乘。'],
      ['只改第 2 个位置的 FFN 输入，第 1 个位置的 FFN 输出会怎样？', ['一定增加', '一定归零', '保持不变'], 2, '各行共享参数，但前馈计算不把不同位置相加。'],
    ],
  },
  {
    name: '拼装 Transformer', icon: 'layers', time: 45,
    title: '拼出一层 Transformer',
    brief: '把前五课接在一起，验证“吃”能不能偷看后面的字。',
    core: '一句话里，每个字都用 4 个数表示。注意力负责读上下文，前馈层加工每个字的表示。两次计算都先归一化，再把改动加回原值，这种结构叫 Pre-LN。',
    guide: [
      ['先让每个字带上位置', '每个字有一行可训练的词向量，每个位置也有一行位置向量。两行相加，让相同的字出现在不同位置时可以有不同的表示。网页用固定初始值方便复现。', 'X = E[字符编号] + P[位置编号]\n4 个字，模型宽度 4，X 为 [4, 4]'],
      ['第一条直连跨过注意力', '先做层归一化，然后用两个头读取上下文。每个头有两维。拼接并投影回四维，最后加回归一化之前的原始 X。', 'H = X + Attention(LN(X))\n每头 Q、K、V 为 [4, 2]，注意力矩阵为 [4, 4]'],
      ['第二条直连跨过前馈层', '这次从 H 开始。每个位置独立完成归一化、升维、激活和降维。第 12 课手工挑选了两张矩阵，这里使用同样的结构，权重改成了可训练的初始值。', 'Y = H + FFN(LN(H))\n宽度依次为 4、8、4，输出 Y 为 [4, 4]'],
      ['整层都要通过因果性检查', '训练时整句话已经放进模型，预测下一个字时却不能提前读答案。把“小猫吃鱼”换成“小猫吃草”，在“吃”的位置应该都只看见“小猫吃”。固定参数、关闭随机性后，比较“小”“猫”“吃”三个位置各自的 4 个数。打开遮罩，12 个数都不变。关闭遮罩，再看哪个数变了。', 'δ = max |Y鱼[:3] − Y草[:3]|\n有遮罩时应接近 0。第 4 行自身允许变化。'],
    ],
    codeInfo: '从零组装一个有两条残差连接的块。打印中间行和注意力矩阵，再检验遮罩。',
    code: blockCode + `
for causal in [True, False]:
    x, h, y, a = block("小猫吃鱼", causal)
    _, _, alt, _ = block("小猫吃草", causal)
    delta = (y[:-1] - alt[:-1]).abs().max().item()
    print("吃的三行", x[2].detach(), h[2].detach(), y[2].detach())
    print("头 A 的权重", a[0].detach())
    print("遮罩", causal, "前文最大差", delta)
    if causal:
        assert delta < 1e-9
    else:
        assert delta > 1e-4`,
    challenge: '把句子换成“小兔吃草”和“小兔吃鱼”。只比较第 3 行与比较前三行，哪个检查更严格？',
    quiz: [
      ['Pre-LN 结构中，注意力算完后直接加回的是什么？', ['原来的输入 X', '归一化后的 X', '未来位置的值'], 0, '直连绕过了归一化和注意力，直接传递原输入。'],
      ['模型宽度 256，均分给 4 个头。每头维度是多少？', ['256', '128', '64'], 2, '256 除以 4 等于 64。四个头拼接后恢复宽度 256。'],
      ['只改第 4 个字，正确的因果性检查应该比较哪些位置？', ['只比较第 4 位', '比较全部前 3 位', '只比较最后两位'], 1, '第 4 位可以读自己，前 3 位都不应受到它的影响。'],
    ],
  },
  {
    name: '训练迷你 GPT', icon: 'cup', time: 60,
    title: '训练你的迷你 GPT',
    brief: '两句话、192 个参数，在浏览器里完成训练和预测。',
    core: '让“小猫吃”和“小兔吃”共享模型。最后一个字相同，能否靠前文预测不同的下一个字？',
    guide: [
      ['从一个块到语言模型', '沿用上节的块，输入是词向量与位置向量之和。末尾再做一次 LayerNorm，用 4 × 6 的权重矩阵得到六个字的分数。这里没有偏置和可学习的归一化参数。位置表预留四行，训练只用到前三行。', '词表 24 + 位置 16 + 注意力 64 + 前馈 64 + 输出 24\n共 192 个参数，1 层、2 头、宽度 4'],
      ['把答案错开一格', '两条训练句各提供三个目标，合计六个。对每个位置用因果遮罩，取正确字的负对数概率，再对六项求平均。网页每一步都会重新计算梯度并用 SGD 更新参数。', '输入　小 猫 吃　　 小 兔 吃\n目标　猫 吃 鱼　　 兔 吃 草\n学习率 0.2，整批训练 120 步'],
      ['为什么损失很难接近零？', '两条样本的第一个输入都是“小”，但目标分别是“猫”和“兔”。这时它看不到后文。即使后四个预测都接近完美，前两个目标平分概率时也会留下损失。', '这批数据的平均交叉熵下界\n(2 × ln 2) / 6 ≈ 0.231'],
      ['固定权重，做一次推理', '只换提示里的动物，取最后一个位置的六个分数做 softmax。网页用概率最大的字续写一步。推理时不反传、不更新。这里的两条提示都来自训练集，结果只能说明模型拟合了这两条样本。', '训练时对六个目标算损失。\n推理时只读最后一行，选择一个字。'],
      ['给第三周留一道问题', '把这次损失和两个预测导出到笔记。下一周扩大语料时，先按连续段切开训练集和验证集，再切窗口。这样才能观察模型在没见过的数据上表现如何。', '计划中的放大实验\n4 层、4 头、宽度 256、窗口 128，先跑短批次。'],
    ],
    codeInfo: '可独立运行的 CPU 训练脚本。从相同初值开始，复现网页的第 0、1、30、120 步。',
    code: blockCode + `
samples = ["小猫吃鱼", "小兔吃草"]
opt = torch.optim.SGD(params, lr=0.2)
print("参数量", sum(p.numel() for p in params))

def model(text):
    _, _, y, _ = block(text)
    return norm(y) @ reader

def batch_loss():
    scores = torch.cat([model(s[:-1]) for s in samples])
    targets = torch.cat([ids(s[1:]) for s in samples])
    return F.cross_entropy(scores, targets)

for step in range(121):
    loss = batch_loss()
    if step in [0, 1, 30, 120]:
        print(step, "平均损失", loss.item())
    if step == 120:
        break
    opt.zero_grad()
    loss.backward()
    opt.step()

with torch.no_grad():
    for text in ["小猫吃", "小兔吃"]:
        p = model(text)[-1].softmax(-1)
        print(text, vocab[p.argmax().item()], p)
    assert torch.allclose(model("小猫吃鱼")[:3], model("小猫吃草")[:3])`,
    challenge: '把学习率改到 0.05，从同一初值重新跑。比较第 30 步和第 120 步。再给“小猫吃”换一个训练中没见过的前缀，记下为什么不能凭一次输出判断泛化。',
    quiz: [
      ['“小猫吃鱼”和“小兔吃草”各错开一位，整批有几个预测目标？', ['2 个', '6 个', '8 个'], 1, '每个四字句产生三个相邻目标，两句合计六个。'],
      ['模型看到第一个“小”时，为什么不能总是猜对下一个字？', ['因为没有位置向量', '因为还没做 softmax', '同一个前缀对应两个目标'], 2, '一条训练句接“猫”，另一条接“兔”。遮罩不允许提前读取答案。'],
      ['这次两条续写都正确，可以得到什么结论？', ['拟合了这两条训练提示', '学会了所有动物的饮食', '验证集损失已经足够低'], 0, '两个提示都在训练数据里。推广到新文本的能力还需要独立验证。'],
    ],
  },
];
if (typeof module !== 'undefined') module.exports = weekTwo;
