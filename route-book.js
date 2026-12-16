'use strict';
const RouteBook = ((R) => {
  const file = 'tokenlab-week4.ipynb';
  const cells = [
    [22, '在本机加载模型', '首次下载约 1.5 GB。缓存齐全时可离线运行。看到 mps:0 就用上了 Apple GPU，CPU 也能完成。若重启内核，请从这里逐格往下运行。',
`import json
from pathlib import Path
import torch
from huggingface_hub import snapshot_download
from huggingface_hub.errors import LocalEntryNotFoundError
from transformers import AutoTokenizer, AutoModelForCausalLM, GenerationConfig

MODEL = "${R.model}"
REV = "${R.revision}"
device = "mps" if torch.backends.mps.is_available() else ("cuda" if torch.cuda.is_available() else "cpu")
dtype = torch.float32 if device == "cpu" else torch.float16
files = ["config.json", "generation_config.json", "model.safetensors",
         "tokenizer_config.json", "tokenizer.json", "merges.txt", "vocab.json"]
def weights():
    options = dict(repo_id=MODEL, revision=REV, token=False, allow_patterns=files)
    try:
        cached = Path(snapshot_download(**options, local_files_only=True))
        if all((cached / name).is_file() for name in files):
            return cached
    except LocalEntryNotFoundError:
        pass
    return Path(snapshot_download(**options))

folder = weights()
tok = AutoTokenizer.from_pretrained(folder, local_files_only=True)
model = AutoModelForCausalLM.from_pretrained(
    folder, dtype=dtype, use_safetensors=True, local_files_only=True
).to(device).eval()
print(MODEL, "实际设备", model.device, "参数量", f"{model.num_parameters():,}")`],
    [22, '只读出新生成的部分', '先试一条。比较输入和输出的长度。关闭思考和采样，后面比较两种提示时也固定这些设置。',
`def encode_chat(messages):
    text = tok.apply_chat_template(messages, tokenize=False,
                                   add_generation_prompt=True, enable_thinking=False)
    return tok(text, add_special_tokens=False, return_tensors="pt").to(device)

config = GenerationConfig(do_sample=False, num_beams=1, max_new_tokens=12,
                          eos_token_id=model.generation_config.eos_token_id,
                          pad_token_id=tok.eos_token_id)

@torch.inference_mode()
def reply(messages):
    inputs = encode_chat(messages)
    output = model.generate(**inputs, generation_config=config,
                            use_model_defaults=False, do_sample=False)
    start = inputs.input_ids.shape[1]
    return tok.decode(output[0, start:], skip_special_tokens=True).strip()

hello = [{"role":"user", "content":"只回答数字，三加五等于几？"}]
print("输入 token 数", encode_chat(hello).input_ids.shape[1])
print("新增内容", reply(hello))`],
    [23, '拆开模型收到的对话', '比较用户原话与模板的 token 数。最后一段标明接下来由助手作答。某些汉字由多个片段组成，请把所有编号一起解码。',
`text = hello[0]["content"]
ids = tok.encode(text, add_special_tokens=False)
prompt_ids = encode_chat(hello).input_ids[0].tolist()
print("用户原话", len(ids), ids)
print("完整提示", len(prompt_ids), "额外", len(prompt_ids)-len(ids))
print(tok.decode(prompt_ids, skip_special_tokens=False))
assert tok.decode(ids) == text`],
    [24, '改变保留的候选词', '沿用网页的五个示意分数。先只改 T，再改 K 和 P。正式评测继续用第 22 课的贪心解码。',
`scores = torch.tensor(${JSON.stringify(R.logits)})
T, K, P = 1.0, 5, 0.8
assert T > 0 and 1 <= K <= len(scores) and 0 < P <= 1
# 这五项已经按分数从大到小排好
probs = (scores[:K] / T).softmax(0)
keep = (probs.cumsum(0) - probs) < P
probs = probs * keep
probs /= probs.sum()
for word, value in zip("鱼肉饭草糖", probs):
    print(word, f"{value.item():.1%}")
print("贪心始终选", "鱼肉饭草糖"[scores.argmax().item()])`],
    [25, '把题目和答案分开', '先用课堂版。若本机另备了练习包，可在第二轮把 USE_LOCAL 改成 True，再按顺序运行第 25～28 课。两组结果分开保存。测试集始终保留。',
`USE_LOCAL = False
labels = ["ANSWER", "LOOKUP", "CLARIFY"]
def read_rows(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]

if USE_LOCAL:
    root = Path("消息练习")
    if not (root / "eval/valid_inputs.jsonl").is_file():
        raise FileNotFoundError("此处没有本机练习包，请改回 USE_LOCAL = False")
    dataset = "local-valid"
    inputs = [r["messages"] for r in read_rows(root / "eval/valid_inputs.jsonl")]
    train = [r["messages"] for r in read_rows(root / "route/train.jsonl")]
    demos = [next((r[1]["content"], y) for r in train if r[-1]["content"] == y) for y in labels]
else:
    dataset = "${R.dataset}"
    rule = ${JSON.stringify(R.system)}
    questions = ${JSON.stringify(R.questions.map(([q])=>q),null,2).replace(/\n/g,'\n    ')}
    inputs = [[{"role":"system","content":rule},{"role":"user","content":q}] for q in questions]
    demos = ${JSON.stringify(R.examples,null,2).replace(/\n/g,'\n    ')}

assert len(inputs) == 24
assert all([m["role"] for m in pair] == ["system","user"] for pair in inputs)
assert all(pair[0] == inputs[0][0] for pair in inputs)
texts = [pair[1]["content"] for pair in inputs]
assert len(set(texts)) == 24 and all(q not in texts for q, y in demos)
print(dataset, "共", len(inputs), "题。先自己判断前三题。")
print(*texts[:3], sep="\\n")`],
    [26, '同一道题，两种提示', '零样本只给规则和问题。少样本在中间插入三个示例。数一数角色，确认最后一条用户消息相同。',
`def prompt(pair, few):
    system, user = pair
    messages = [system]
    if few:
        for question, label in demos:
            messages += [{"role":"user","content":question}, {"role":"assistant","content":label}]
    return messages + [user]

for few in (False, True):
    messages = prompt(inputs[0], few)
    print([m["role"] for m in messages], "→", reply(messages))
assert prompt(inputs[0], True)[-1] == prompt(inputs[0], False)[-1]`],
    [27, '用三道练习题调试计分器', '行是真实类别，列是预测类别，最右侧是格式错误。这里先用手写的预测试算，检查非法输出有没有算作漏判。',
`def score(truth, predictions):
    assert len(truth) == len(predictions) > 0
    matrix = [[0]*4 for _ in labels]
    for y, raw in zip(truth, predictions):
        value = raw.strip()
        col = labels.index(value) if value in labels else 3
        matrix[labels.index(y)][col] += 1
    hits = sum(row[i] for i, row in enumerate(matrix))
    f1 = {}
    for i, label in enumerate(labels):
        tp = matrix[i][i]
        fn = sum(matrix[i]) - tp
        fp = sum(row[i] for row in matrix) - tp
        f1[label] = 2*tp / (2*tp + fp + fn or 1)
    return dict(matrix=matrix, hits=hits, accuracy=hits/len(truth),
                invalid=sum(row[3] for row in matrix), f1=f1, macro=sum(f1.values())/3)

check = score(labels, [" ANSWER ", "ANSWER", "我选 CLARIFY"])
print(check)
assert check["hits"] == 1 and check["invalid"] == 1
assert abs(check["macro"] - 2/9) < 1e-8`],
    [28, '自动跑完两组预测', '一共 48 次生成，等待两组都显示 24 / 24。此时只记录原始预测，下一格再读取标准答案。',
`def predict_all(few):
    predictions = []
    for pair in inputs:
        predictions.append(reply(prompt(pair, few)))
        if len(predictions) % 6 == 0:
            print("三示例" if few else "只给规则", len(predictions), "/ 24")
    return predictions

run = dict(dataset=dataset, model=MODEL, revision=REV, questions=texts, examples=demos,
           system=inputs[0][0]["content"], device=str(model.device), dtype=str(dtype),
           thinking=False, do_sample=False, max_new_tokens=config.max_new_tokens,
           zero=predict_all(False), few=predict_all(True))`],
    [28, '保存基线和错题', '先比较宏平均 F1，再比命中数、非法回答数。完全相同时选更短的零样本。课堂版 JSON 可以在网页第 28 课本地查看，文件不上传。重跑会更新同名结果。',
`assert run["dataset"] == dataset and run["questions"] == texts
if dataset == "local-valid":
    valid = [r["messages"] for r in read_rows(root / "route/valid.jsonl")]
    assert [row[:-1] for row in valid] == inputs
    truth = [row[-1]["content"] for row in valid]
else:
    truth = ${JSON.stringify(R.questions.map(([,y])=>R.labels[y]))}
assert all(truth.count(y) == 8 for y in labels)
metrics = {key:score(truth, run[key]) for key in ("zero","few")}
for key, result in metrics.items():
    print(key, result["hits"], "/ 24", "格式错误", result["invalid"],
          "宏平均 F1", round(result["macro"], 3), result["f1"])
    for label, row in zip(labels, result["matrix"]):
        print(label, row)

def ranking(key):
    r = metrics[key]
    return (r["macro"], r["hits"], -r["invalid"], key == "zero")

best = max(metrics, key=ranking)
errors = [dict(question=q, expected=y, actual=a) for q, y, a in zip(texts, truth, run[best]) if a.strip() != y]
run.update(metrics=metrics, baseline=best, errors=errors)
path = Path(dataset + ".json")
path.write_text(json.dumps(run, ensure_ascii=False, indent=2), encoding="utf-8")
print("已保存", path, "选用", best, "第一条错题", errors[:1])`],
  ];
  function notebook() {
    const cell = (cell_type, source) => ({
      cell_type, source:source.split(/(?<=\n)/), metadata:{},
      ...(cell_type==='code' ? {outputs:[],execution_count:null} : {}),
    });
    return {nbformat:4, nbformat_minor:4,
      metadata:{kernelspec:{name:'python3',language:'python',display_name:'Python 3'}},
      cells:[cell('markdown','# TokenLab · 第四周 · 提示与评测\n\n在装有 PyTorch 和 Transformers 4.57.3 的环境里，先按 **Shift + Enter** 运行第 22 课的两格。看到设备和模型回复，再继续。重启后请从顶部重新运行，避免变量未定义。\n\n所有消息均为虚构练习，只分标签，不执行指令。第 28 课会写出 JSON 结果。'),
        ...cells.flatMap(([day,name,tip,code])=>[cell('markdown','## 第 '+day+' 课 · '+name+'\n\n'+tip),cell('code',code)])]};
  }
  function source(day) {
    return cells.filter(([n])=>n===day).map(([,title,,code])=>'# '+title+'\n'+code).join('\n\n');
  }
  return {file,cells,source,notebook};
})(typeof module!=='undefined' ? require('./routing.js') : Routing);
if (typeof module!=='undefined') module.exports = RouteBook;
