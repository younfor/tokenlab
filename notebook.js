'use strict';
// Single source for the web snippets, downloadable notebook and the public Colab copy.
const Notebook = (() => {
  const cells = [
    [15, '留出没见过的句子', '在 CPU 上就能完成前三课。这个小语料只用来练习训练流程。每个字和句号各占一个 token。', String.raw`import math, random, time
from pathlib import Path
import torch
from torch import nn
import torch.nn.functional as F

pets = ["猫吃鱼", "兔吃草", "狗吃肉", "牛吃草",
        "羊吃草", "鸭吃米", "鸟吃虫", "鸡吃米"]
times = ["早上", "中午", "晚上", "清晨", "午后", "傍晚"]
places = ["河边", "园里", "田里", "山上", "家里", "路边", "桥下", "树下"]
train, valid = [], []
for i, pet in enumerate(pets):
    for j, when in enumerate(times):
        for k, where in enumerate(places):
            sentence = f"小{pet[0]}{when}在{where}{pet[1:]}。"
            group = valid if (i + j + k) % 8 == 7 else train
            group.append(sentence)
assert set(train).isdisjoint(valid)
print("训练", len(train), train[0], "验证", len(valid), valid[0])

vocab = list(dict.fromkeys("".join(train)))
V = len(vocab)
ids = {ch: i for i, ch in enumerate(vocab)}
def encode(text):
    return torch.tensor([ids[ch] for ch in text], dtype=torch.long)
def decode(row):
    return "".join(vocab[i] for i in row.tolist())

# 两边分别打乱整句再拼接。任何窗口都只在自己这一边移动。
def stream(lines):
    return encode("".join(random.Random(42).sample(lines, len(lines))))
tr, va = stream(train), stream(valid)
example = encode(train[0])
print("词表", V, "输入", decode(example[:4]), "目标", decode(example[1:5]))`],

    [16, '拼装四层 GPT', '在 Mac 上保留 DEVICE = "auto"。看输出中的 mps（Apple GPU），再看参数量和输出形状。要切换设备，改完后重启内核并从头运行。', String.raw`D, H, L, T, B = 256, 4, 4, 128, 4
# auto 自动选设备。要指定设备，可改成 "mps"、"cuda" 或 "cpu"。
DEVICE = "auto"

def choose_device(requested):
    available = {"mps": torch.backends.mps.is_available(),
                 "cuda": torch.cuda.is_available(), "cpu": True}
    if requested == "auto":
        return next(name for name, ready in available.items() if ready)
    if not available.get(requested):
        raise RuntimeError(f"{requested} 不可用，请检查 PyTorch 环境，或先用 cpu")
    return requested

device = choose_device(DEVICE)
if device == "cpu":
    torch.set_num_threads(min(torch.get_num_threads(), 4))
label = {"mps": "Apple GPU", "cpu": "CPU", "cuda": "NVIDIA GPU"}
print("设备", device, label[device], "· PyTorch", torch.__version__)

class GPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.token = nn.Embedding(V, D)
        self.pos = nn.Embedding(T, D)
        self.blocks = nn.ModuleList([
            nn.TransformerEncoderLayer(D, H, 4*D, dropout=0.0,
                activation="gelu", batch_first=True, norm_first=True)
            for _ in range(L)])
        self.out = nn.Sequential(nn.LayerNorm(D), nn.Linear(D, V, bias=False))
        self.register_buffer("mask", torch.triu(
            torch.ones(T, T, dtype=torch.bool), diagonal=1))

    def forward(self, x):
        n = x.size(1)
        h = self.token(x) + self.pos(torch.arange(n, device=x.device))
        for layer in self.blocks:
            h = layer(h, src_mask=self.mask[:n, :n])
        return self.out(h)

torch.manual_seed(42)
probe = GPT().to(device)
print("模型位置", next(probe.parameters()).device, "参数量", sum(p.numel() for p in probe.parameters()))
with torch.no_grad():
    a = probe(encode("小猫吃鱼")[None].to(device))
    b = probe(encode("小猫吃草")[None].to(device))
    print("分数形状", a.shape)
    torch.testing.assert_close(a[:, :3], b[:, :3], atol=1e-5, rtol=1e-5)`],

    [17, '看懂一次更新', '用一个参数做二选一。这个例子独立于 GPT，沿用第 16 课选好的设备，不会改动 GPT 的权重。', String.raw`score = nn.Parameter(torch.tensor(0.0, device=device))
sgd = torch.optim.SGD([score], lr=1.0)
sgd.zero_grad(set_to_none=True)
loss = F.binary_cross_entropy_with_logits(score, torch.ones_like(score))
print("更新前，鱼的概率", score.sigmoid().item())
loss.backward()
print("梯度", score.grad.item(), "分数仍是", score.item())
sgd.step()
print("更新后，鱼的概率", score.sigmoid().item())`],

    [18, '用同一把尺子评估', '在 Mac 上直接运行。下面的训练单元会打印三个设备位置，应该都以 mps 开头。若用 Colab，在选择 GPU 后从头重跑。', String.raw`LR = 0.0005
def new_run():
    torch.manual_seed(42)
    net = GPT().to(device)
    opt = torch.optim.AdamW(net.parameters(), lr=LR)
    return net, opt, torch.Generator().manual_seed(73)

def batch(data, starts):
    ix = starts[:, None] + torch.arange(T)
    return data[ix].to(device), data[ix + 1].to(device)

def objective(net, x, y):
    return F.cross_entropy(net(x).flatten(0, 1), y.flatten())

def show_devices(net):
    x, y = batch(tr, torch.arange(B))
    weight = next(net.parameters())
    print("模型", weight.device, "· 输入", x.device, "· 目标", y.device)
    assert weight.device == x.device == y.device and weight.device.type == device

def update(net, opt, rng):
    net.train()
    starts = torch.randint(len(tr)-T, (B,), generator=rng)
    x, y = batch(tr, starts)
    opt.zero_grad(set_to_none=True)
    loss = objective(net, x, y)
    loss.backward()
    opt.step()
    return starts

@torch.no_grad()
def evaluate(net, data):
    net.eval()
    # 每次取同样的四段。验证只读，不反传。
    starts = torch.linspace(0, len(data)-T-1, B).long()
    return objective(net, *batch(data, starts)).item()

@torch.no_grad()
def generate(net, prompt, count=12):
    net.eval()
    x = encode(prompt)[None].to(device)
    for _ in range(count):
        nxt = net(x[:, -T:])[:, -1].argmax(-1, keepdim=True)
        x = torch.cat([x, nxt], 1)
    return decode(x[0])`],

    [18, '先跑短实验，再决定是否继续', '默认只跑 10 步。检查损失和输出后，把 TARGET 改为 100，再改成 500，只重跑这一格就能接着训练。要改学习率做对照时，改上一格的 LR 并运行它，再把 RESTART 设为 True 运行一遍，之后改回 False。', String.raw`TARGET = 10
RESTART = False
if RESTART or "history" not in globals():
    model, optimizer, sampler = new_run()
    history, samples, step = [], {}, 0
    run_lr = LR
show_devices(model)
assert TARGET >= step and LR == run_lr, "修改配置后请从同一初值重新开始"
def record():
    row = [step, evaluate(model, tr), evaluate(model, va)]
    history.append(row)
    if step in (0, 10, 100, 500) or step == TARGET:
        samples[step] = generate(model, "小猫早上在")
        print(step, "训练 %.3f 验证 %.3f" % tuple(row[1:]), samples[step])
if not history:
    record()
while step < TARGET:
    update(model, optimizer, sampler)
    step += 1
    if step == 10 or step % 25 == 0 or step == TARGET:
        record()
print("已完成", step, "步，累计训练", B*T*step, "个 token")`],

    [19, '找到验证损失最低的记录', '对比相同步数的两条曲线。改变学习率之前，把这次曲线和生成样本保存下来。', String.raw`best = min(history, key=lambda row: row[2])
print("验证损失最低的记录", best)
for i, text in samples.items():
    print(i, text)
try:
    import matplotlib.pyplot as plt
    steps, train_loss, valid_loss = zip(*history)
    plt.plot(steps, train_loss, label="train")
    plt.plot(steps, valid_loss, label="validation")
    plt.scatter(best[0], best[2], color="black", label="best recorded")
    plt.xlabel("updates")
    plt.ylabel("cross-entropy")
    plt.legend()
    plt.show()
except ImportError:
    print("步数、训练损失、验证损失", history)`],

    [20, '保存训练现场', 'Mac 上的 .pt 文件保存在当前工作目录，通常与笔记本放在一起。记下文件名，关闭前保存笔记本。用 Colab 时记得把 .pt 下载到本机。', String.raw`from tempfile import mkstemp
import os
fd, name = mkstemp(prefix=f"tokenlab-{step}-", suffix=".pt", dir=".")
os.close(fd)
path = Path(name)
torch.save(dict(model=model.state_dict(), optimizer=optimizer.state_dict(),
    sampler=sampler.get_state(), cpu_rng=torch.get_rng_state(),
    cuda_rng=torch.cuda.get_rng_state() if device == "cuda" else None,
    mps_rng=torch.mps.get_rng_state() if device == "mps" else None,
    step=step, history=history, samples=samples, lr=run_lr,
    config=(D, H, L, T, B), vocab=vocab, train=tr, valid=va), path)
print("已保存", path.name, "步数", step)
print("下批起点预览", torch.randint(len(tr)-T, (B,),
    generator=torch.Generator().set_state(sampler.get_state())).tolist())`],

    [20, '换一个进程再接着跑', '刚保存完可以直接运行。重启后先运行第 15、16 课和第 18 课第一格，然后把 filename 填成自己的 .pt 文件名。在 Mac 上保留文件原位，使用 Colab 时先上传。恢复后会自动再训练 10 步。', String.raw`filename = ""
if filename:
    path = Path(filename)
if "path" not in globals() or not path.is_file():
    raise FileNotFoundError("先保存检查点，或上传文件并填写 filename")
saved = torch.load(path, map_location="cpu", weights_only=True)
assert saved["config"] == (D, H, L, T, B) and saved["vocab"] == vocab
assert torch.equal(saved["train"], tr) and torch.equal(saved["valid"], va)
LR = run_lr = saved["lr"]
model, optimizer, sampler = new_run()
model.load_state_dict(saved["model"])
optimizer.load_state_dict(saved["optimizer"])
sampler.set_state(saved["sampler"])
torch.set_rng_state(saved["cpu_rng"])
if device == "cuda" and saved["cuda_rng"] is not None:
    torch.cuda.set_rng_state(saved["cuda_rng"])
if device == "mps" and saved.get("mps_rng") is not None:
    torch.mps.set_rng_state(saved["mps_rng"])
show_devices(model)
step, history, samples = saved["step"], saved["history"], saved["samples"]
print("恢复步数", step, "验证损失", evaluate(model, va))
for _ in range(10):
    starts = update(model, optimizer, sampler)
    step += 1
    if step == saved["step"] + 1:
        print("续训首批起点", starts.tolist())
history.append([step, evaluate(model, tr), evaluate(model, va)])
print("续训后", history[-1])`],

    [21, '计时逐字生成', '只测单请求、批量 1，不使用 KV 缓存。先预热，再重复三次。输入提前编码并送入设备，计时不含加载、分词和网络。', String.raw`def sync():
    if device == "cuda":
        torch.cuda.synchronize()
    elif device == "mps":
        torch.mps.synchronize()

@torch.no_grad()
def timed(net, prompt, count=32):
    assert count >= 2
    net.eval()
    x = encode(prompt)[None].to(device)
    sync()
    start = time.perf_counter()
    for i in range(count):
        token = net(x[:, -T:])[:, -1].argmax(-1, keepdim=True)
        x = torch.cat([x, token], 1)
        if i == 0:
            sync()
            first = time.perf_counter()
    sync()
    end = time.perf_counter()
    return decode(x[0]), (first-start)*1000, (count-1)/(end-first)

prompt = "小猫早上在"
timed(model, prompt)
for _ in range(3):
    text, ms, tps = timed(model, prompt)
    print(device, text, "首字 %.2f ms，后续 %.2f token/s" % (ms, tps))`],
  ];

  const file = 'tokenlab-week3.ipynb';
  const colab = 'https://colab.research.google.com/github/younfor/tokenlab/blob/gh-pages/' + file;
  function notebook() {
    const cell = (cell_type, source) => ({
      cell_type, metadata: {}, source: source.split(/(?<=\n)/),
      ...(cell_type === 'code' ? { execution_count: null, outputs: [] } : {}),
    });
    return {
      nbformat: 4, nbformat_minor: 4,
      metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' } },
      cells: [cell('markdown', '# TokenLab · 从语料到推理\n\n第一次练习时，逐格按 **Shift + Enter** 运行到第 18 课第二格就停下。第 16 课自动选设备，在支持的 Mac 上会显示 **mps · Apple GPU**。第 18 课会列出模型、输入和目标的实际位置。\n\n**先跑 10 步**，看看验证损失和生成的句子。想继续就在同一内核里把 TARGET 改成 100，只重跑这一格。第 20 课的恢复格会另外训练 10 步。网页展示 CPU 参考结果，各设备可能略有不同。'),
        ...cells.flatMap(([day, title, tip, code]) => [
          cell('markdown', '## 第 ' + day + ' 课 · ' + title + '\n\n' + tip),
          cell('code', code),
        ])],
    };
  }
  function source(day) {
    return cells.filter(([n]) => n === day).map(([, title, , code]) => '# ' + title + '\n' + code).join('\n\n');
  }
  return { file, colab, notebook, source, cells };
})();
if (typeof module !== 'undefined') module.exports = Notebook;
