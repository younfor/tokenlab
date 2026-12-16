'use strict';
// Shared preparation cells are included in each standalone download.
const FieldBooks = ((A,R,B,G) => {
  const file=w=>'tokenlab-week'+w+'.ipynb';
  const card=(n,tip,code)=>[n,A.lessons[n-29].name,tip,code];
  const block=(name,code)=>[0,name,'本周只需运行一次。重启内核后从本格开始。',code];
  const base=`import json, time, random, statistics, hashlib, gc
from pathlib import Path
from tempfile import mkdtemp
import mlx.core as mx
import mlx.nn as nn
import mlx.optimizers as optim
from mlx.utils import tree_flatten, tree_map
from mlx_lm import load, generate
from mlx_lm.tuner.utils import linear_to_lora_layers
from mlx_lm.models.cache import make_prompt_cache
from huggingface_hub import snapshot_download
from huggingface_hub.errors import LocalEntryNotFoundError

MODEL = ${JSON.stringify(R.model)}
REV = ${JSON.stringify(R.revision)}
${B.cells[0][3].slice(B.cells[0][3].indexOf('files = '),B.cells[0][3].indexOf('folder = weights()'))}
folder = weights()
def fresh(low=False):
    net, tokenizer = load(str(folder))
    if low:
        nn.quantize(net, group_size=64, bits=4, mode="affine")
    mx.eval(net.parameters())
    net.eval()
    return net, tokenizer

def megabytes(net):
    return sum(x.nbytes for _,x in tree_flatten(net.parameters())) / 1e6

def encode_turns(tokenizer, messages):
    return tokenizer.apply_chat_template(messages, tokenize=True,
        enable_thinking=False, add_generation_prompt=True)

def greedy(net, tokenizer, ids, count=12):
    net.eval()
    return generate(net, tokenizer, prompt=list(ids), max_tokens=count, verbose=False).strip()

print("权重已就绪", MODEL, "版本", REV[:10])`;
  const data=`# 默认优先使用本机第四周练习包。没有该目录时使用公开课堂题。
root = Path("../week-04/消息练习")
LOCAL = (root / "route/train.jsonl").is_file()
labels = ["ANSWER","LOOKUP","CLARIFY"]

def read_lines(file):
    return [json.loads(line) for line in file.read_text(encoding="utf-8").splitlines() if line.strip()]

if LOCAL:
    train_rows = [r["messages"] for r in read_lines(root / "route/train.jsonl")]
    pairs = [r["messages"] for r in read_lines(root / "eval/valid_inputs.jsonl")]
    system = pairs[0][0]["content"]
    examples = [next([r[1]["content"], y] for r in train_rows if r[-1]["content"]==y) for y in labels]
    training = [(r[1]["content"], r[2]["content"]) for r in train_rows]
    questions = [p[1]["content"] for p in pairs]
    assert all(p[0]["content"]==system and [m["role"] for m in p]==["system","user"] for p in pairs)
else:
    system = ${JSON.stringify(R.system)}
    examples = ${JSON.stringify(R.examples)}
    questions = ${JSON.stringify(R.questions.map(t=>t[0]),null,2).replace(/\n/g,'\n    ')}
    # 24 个全新主题，每个主题三种意图。用于练流程，不代表真实用户分布。
    things = "水杯 台灯 背包 茶壶 键盘 鼠标 雨伞 帽子 毛巾 枕头 花瓶 靠垫 画框 餐盘 地毯 托盘 相机 手表 皮带 手套 眼镜 风扇 便签 耳机".split()
    training = []
    for i, item in enumerate(things, 1):
        training += [(f"每件{item}售价{i+2}元，两件共多少钱？",labels[0]),
                     (f"青藤商城货号 T{i} 的{item}还有现货吗？",labels[1]),
                     (f"上次说的那件{item}怎么样？",labels[2])]

dataset = "local" if LOCAL else "class"
assert len(training)==72 and len(questions)==len(set(questions))==24
assert not set(questions).intersection(t for t,_ in training + examples)
assert all(y in labels for _,y in training)

def turns(text):
    messages = [dict(role="system",content=system)]
    for q,y in examples:
        messages.extend([dict(role="user",content=q),dict(role="assistant",content=y)])
    return messages + [dict(role="user",content=text)]

def predict(net, tokenizer, texts):
    return [greedy(net, tokenizer, encode_turns(tokenizer, turns(t))) for t in texts]

def validation_key():
    if LOCAL:
        gold=[r["messages"] for r in read_lines(root / "route/valid.jsonl")]
        assert [r[:-1] for r in gold]==pairs
        return [r[-1]["content"] for r in gold]
    return ${JSON.stringify(R.questions.map(t=>R.labels[t[1]]))}

${B.cells.find(c=>c[0]===27)[3].split('check =')[0]}
def evaluate(net, tokenizer):
    answers = predict(net,tokenizer,questions)
    metrics = score(validation_key(), answers)
    print("命中",metrics["hits"],"/ 24，格式错",metrics["invalid"],
          "宏 F1",round(metrics["macro"],3),metrics["f1"])
    return answers,metrics

print("数据",dataset,"训练",len(training),"验证",len(questions),"示例",len(examples))`;
  const adapter=`CFG = dict(rank=8, scale=2.0, dropout=0.0, keys=["self_attn.q_proj","self_attn.v_proj"])
LAYERS = 4
def install_adapter(net):
    mx.random.seed(42)
    net.freeze()
    linear_to_lora_layers(net, LAYERS, CFG)
    params = dict(tree_flatten(net.trainable_parameters()))
    assert len(params)==LAYERS*4 and all(k.endswith(("lora_a","lora_b")) for k in params)
    mx.eval(net.parameters())
    return params

def digest(x):
    return hashlib.sha256(x).hexdigest()

def save_adapter(net, low, epoch, metric):
    path = Path(mkdtemp(prefix=f"route-{dataset}-",dir="."))
    mx.save_safetensors(str(path/"delta.safetensors"),dict(tree_flatten(net.trainable_parameters())))
    meta = dict(model=MODEL, revision=REV, data=dataset, low=low, group=64 if low else None,
                config=CFG, layers=LAYERS, epoch=epoch, metric=metric,
                sha=digest((path/"delta.safetensors").read_bytes()))
    (path/"info.json").write_text(json.dumps(meta,indent=2),encoding="utf-8")
    print("适配器目录",path)
    return path

def restore(path):
    info=json.loads((path/"info.json").read_text(encoding="utf-8"))
    assert (info["model"], info["revision"],info["data"],info["config"],info["layers"]) == (MODEL,REV,dataset,CFG,LAYERS)
    weight=path/"delta.safetensors"
    assert digest(weight.read_bytes())==info["sha"]
    net, tokenizer=fresh(info["low"])
    initial=install_adapter(net)
    saved=mx.load(str(weight))
    assert set(initial)==set(saved) and all(saved[k].shape==v.shape for k,v in initial.items())
    net.load_weights(list(saved.items()), strict=False)
    net.eval()
    mx.eval(net.parameters())
    assert all(mx.array_equal(saved[k],v).item() for k,v in tree_flatten(net.trainable_parameters()))
    return net,tokenizer`;
  const mask=`def encode_row(tok, text, label):
    prefix=encode_turns(tok,turns(text))
    target=tok.encode(label,add_special_tokens=False) + [tok.eos_token_id]
    assert target and tok.decode(target[:-1]).strip()==label
    return prefix+target, len(prefix)

def batch(tok, rows):
    seq=[encode_row(tok,*r) for r in rows]
    width=max(len(ids) for ids,_ in seq)
    values=mx.array([ids+[0]*(width-len(ids)) for ids,_ in seq])
    # 每个输入位置预测下一位，所以从 prefix_len - 1 开始计分
    mask=mx.array([[float(start<=j<len(ids)) for j in range(1,width)] for ids,start in seq])
    return values[:,:-1], values[:,1:], mask

def loss_sum(net,x,y,mask):
    logits=net(x).astype(mx.float32)
    return (nn.losses.cross_entropy(logits,y,reduction="none")*mask).sum()`;
  const loop=`def update(net,tok,opt,rows,micro):
    assert len(rows)%micro==0
    net.train()
    grad_fn=nn.value_and_grad(net,loss_sum)
    sums=None
    total=0
    n_inputs=0
    n_loss=0
    for start in range(0,len(rows),micro):
        chunk=rows[start:start+micro]
        x,y,mask=batch(tok,chunk)
        value,g=grad_fn(net,x,y,mask)
        sums=g if sums is None else tree_map(lambda a,b:a+b,sums,g)
        mx.eval(value,sums)
        total+=value.item()
        n_loss+=int(mask.sum().item())
        n_inputs+=sum(len(encode_row(tok,*r)[0])-1 for r in chunk)
    assert n_loss>0
    opt.update(net,tree_map(lambda a:a/n_loss,sums))
    mx.eval(net.parameters(),opt.state)
    net.eval()
    return total/n_loss,n_inputs,n_loss

def epoch_run(net,tok,opt,rows,micro=1,seed=42):
    shuffled=list(rows)
    random.Random(seed).shuffle(shuffled)
    assert len(shuffled)%4==0
    t0=time.perf_counter()
    steps=[update(net,tok,opt,shuffled[i:i+4],micro) for i in range(0,len(shuffled),4)]
    elapsed=time.perf_counter()-t0
    tokens=sum(x[1] for x in steps)
    targets=sum(x[2] for x in steps)
    return dict(loss=sum(x[0]*x[2] for x in steps)/targets, steps=len(steps),
                inputs=tokens,targets=targets,seconds=elapsed,train_tps=tokens/elapsed)`;
  const five=[
    block('复用 Qwen 与第四周题目',base+'\n\n'+data),
    card(29,'先看设备和题集。核对 24 条初始预测，找到一条应追问却没有追问的错题。',`net,tok=fresh()
before,base_metrics=evaluate(net,tok)
truth=validation_key()
print("错题示例",[(t,a,y) for t,a,y in zip(questions,before,truth) if a!=y][:2])`),
    card(30,'输出最后几项 token 与遮罩。0 表示忽略损失，提示仍然可见。',mask+`

x,y,mask=batch(tok,training[:2])
print("最后 10 项",list(zip(y[0].tolist(),mask[0].tolist()))[-10:])
seq,offset=encode_row(tok,*training[0])
print("目标",tok.decode(seq[offset:]),"监督数",int(mask[0].sum().item()))
assert int(mask[0].sum().item())==len(seq)-offset`),
    card(31,'仅为最后四层的查询和值投影添加低秩矩阵。看可训练参数占原模型的比例。',adapter+`

nbase=sum(x.size for _,x in tree_flatten(net.parameters()))
params=install_adapter(net)
ntrain=sum(p.size for p in params.values())
print("可训练",ntrain,"占原模型",f"{ntrain/nbase:.4%}")
print([(k,v.shape) for k,v in list(params.items())[:4]])`),
    card(32,'在八题试训之前，检查 B 是否由零开始，并做一次真实更新。',loop+`

def b_size(net):
    return sum(mx.abs(v).sum().item() for k,v in tree_flatten(net.trainable_parameters()) if k.endswith("lora_b"))

assert b_size(net)==0
opt=optim.Adam(learning_rate=2e-4)
print("首步损失、输入和监督数",update(net,tok,opt,training[:4],1))
print("B 绝对值之和",b_size(net))
assert b_size(net)>0`),
    card(33,'重置后固定八条样本。先记损失，再比较整段标签是否正确。若没有改善，先检查目标位置。',`net,tok=fresh()
install_adapter(net)
opt=optim.Adam(learning_rate=2e-4)
small=training[:8]
for epoch in range(4):
    print("试训",epoch+1,epoch_run(net,tok,opt,small)["loss"])
pred=predict(net,tok,[q for q,y in small])
print("训练八题命中",sum(a==y for a,(_,y) in zip(pred,small)),"/ 8")`),
    card(34,'重新加载干净底座。默认训练一轮，每轮 18 次更新。可以在 1～3 之间改 EPOCHS。每轮保存到新目录。',`EPOCHS=1
assert EPOCHS in (1,2,3)
net,tok=fresh()
install_adapter(net)
opt=optim.Adam(learning_rate=2e-4)
choices=[]
for epoch in range(1,EPOCHS+1):
    print("正式训练",epoch,epoch_run(net,tok,opt,training,seed=42+epoch))
    answers,metrics=evaluate(net,tok)
    path=save_adapter(net,False,epoch,metrics)
    choices.append((metrics,path,answers))`),
    card(35,'先核对适配器参数与重载结果，再数改对、改错。保留目录名，第八周复用。',`def rank(m):
    return m["macro"],m["hits"],-m["invalid"]
metric,path,after=max(choices,key=lambda item:rank(item[0]))
restored,rtok=restore(path)
assert predict(restored,rtok,questions[:3])==after[:3]
fixed=sum(a!=y and b==y for a,b,y in zip(before,after,truth))
broken=sum(a==y and b!=y for a,b,y in zip(before,after,truth))
print("已核对 3 题，改对",fixed,"改错",broken)
print("验证集建议保留",path if rank(metric)>rank(base_metrics) else "未微调底座")`)
  ];
  const six=[
    block('准备量化对照', [base,data,adapter,mask,loop].join('\n\n')),
    card(36,'先看高精度权重的真实字节数。只在同一底座上改变位宽。',`net,tok=fresh()
print("参数数组 MB",megabytes(net))
print("理想 4 位 MB",sum(v.size for _,v in tree_flatten(net.parameters()))/2e6)
high,_=evaluate(net,tok)
del net
gc.collect()
mx.clear_cache()`),
    card(37,'先手算等距刻度，再由 MLX 做 64 元素一组的 4 位仿射量化。',`for levels in (4,16,256):
    v=round(0.37*(levels-1))/(levels-1)
    print(levels,"还原值",v,"误差",abs(v-0.37))
x=mx.linspace(-1,1,64).reshape(1,64)
w,scales,biases=mx.quantize(x,group_size=64,bits=4)
approx=mx.dequantize(w,scales,biases,group_size=64,bits=4)
print("最大绝对误差",mx.max(mx.abs(x-approx)).item())`),
    card(38,'先测未微调的量化底座，再接 LoRA。打印可训练参数占原模型的比例。',`low_net,tok=fresh(True)
print("4 位参数数组 MB",megabytes(low_net))
quant,quant_score=evaluate(low_net,tok)
params=install_adapter(low_net)
ntrain=sum(p.size for p in params.values())
print("可训练参数",ntrain,"占原模型",f"{ntrain/596049920:.4%}")
print("状态示例",list(params)[:4])
del low_net,params`),
    card(39,'同四条样本分别按 1 × 4 和 2 × 2 组织。输出的监督数应该相等。',`def supervised(micro):
    return sum(int(batch(tok,training[i:i+micro])[2].sum().item()) for i in range(0,4,micro))
print(supervised(1),supervised(2))
assert supervised(1)==supervised(2)`),
    card(40,'加载和训练分开记。两组共用同样的 8 条预热样本，预热权重不会带入正式比较。',`def trial(micro, warmup=False):
    gc.collect()
    mx.clear_cache()
    mx.reset_peak_memory()
    net,tok=fresh(True)
    install_adapter(net)
    load_peak=mx.get_peak_memory()/1e6
    opt=optim.Adam(learning_rate=2e-4)
    mx.reset_peak_memory()
    stats=epoch_run(net,tok,opt,training[:8] if warmup else training,micro=micro)
    stats.update(micro=micro,load_MB=load_peak,train_MB=mx.get_peak_memory()/1e6)
    if warmup: return stats
    answers,metric=evaluate(net,tok)
    path=save_adapter(net,True,1,metric)
    return stats,answers,metric,path

for size in (1,2):
    print("预热，含首次更新",trial(size,True))`),
    card(41,'两组各训练一轮。吞吐包含数据准备、前向、反向和更新，不含载入、评测和存盘。',`runs=[trial(m) for m in (1,2)]
for stats,answers,metric,path in runs:
    print(stats,"目录",path)
for key in ("inputs","targets","steps"):
    assert runs[0][0][key]==runs[1][0][key]
print("CUDA、Colab CU 未测。这里记录的是 MLX 统计。")`),
    card(42,'同模型不同精度先比较未微调质量，再看量化底座加适配器的变化。',`for name,a in [("原精度",high),("4 位",quant)]+[("4 位 + LoRA，微批次 "+str(r[0]["micro"]),r[1]) for r in runs]:
    m=score(validation_key(),a)
    print(name,"命中",m["hits"],"格式错",m["invalid"],"宏 F1",round(m["macro"],3))
print("量化前后输出有变化的题", [i+1 for i,(a,b) in enumerate(zip(high,quant)) if a!=b])
net,tok=restore(runs[0][3])
assert predict(net,tok,questions[:3])==runs[0][1][:3]`)
  ];
  // Reuse the original class definition and vocabulary, without touching the old notebook.
  const py=G.source(15)+'\n\n'+G.source(16).split('probe = GPT()')[0];
  const timed=`def prefill_decode(net, ids, n=32):
    # 不提前遇 EOS 停止，固定计算工作量，不用于质量评分
    cache=make_prompt_cache(net)
    mx.synchronize()
    t0=time.perf_counter()
    y=net(mx.array([ids]),cache=cache)[:,-1,:]
    mx.eval(y)
    tp=time.perf_counter()
    token=mx.argmax(y,axis=-1)
    mx.eval(token)
    t1=time.perf_counter()
    for _ in range(n-1):
        token=mx.argmax(net(token[:,None],cache=cache)[:,-1,:],axis=-1)
        mx.eval(token)
    t2=time.perf_counter()
    return (1000*(tp-t0),1000*(t1-t0),(n-1)/(t2-t1))`;
  const seven=[
    block('沿用第 15、16 课的小 GPT',py),
    card(43,'优先选择第三周步数最高的自己保存的检查点。没有时用随机模型，只验证计算，不评价生成质量。',`files=list(Path("../week-03").glob("tokenlab-*-*.pt"))
net=GPT().to(device).eval()
if files:
    src=max(files,key=lambda p:int(p.name.split("-")[1]))
    saved=torch.load(src,map_location="cpu",weights_only=True)
    assert saved["vocab"]==vocab and saved["config"]==(D,H,L,T,B)
    net.load_state_dict(saved["model"])
    print("读取检查点",src.name)
else:
    print("使用随机权重演练")
prefix=tr[:32][None].to(device)
with torch.inference_mode():
    print("一次读入",prefix.shape,"输出", net(prefix).shape)`),
    card(44,'复用原来的投影权重，拆开 Q、K、V。初次只检查第一个头的形状。',`def project(layer,h):
    a=layer.self_attn
    q,k,v=F.linear(layer.norm1(h),a.in_proj_weight,a.in_proj_bias).chunk(3,dim=-1)
    def heads(t):
        return t.reshape(t.shape[0],t.shape[1],H,D//H).transpose(1,2)
    return heads(q),heads(k),heads(v)

with torch.inference_mode():
    h=net.token(prefix)+net.pos(torch.arange(prefix.size(1),device=device))
    print("批、头、位置、头宽",[x.shape for x in project(net.blocks[0],h)])`),
    card(45,'用绝对位置构造可见区域。注意这里布尔真代表允许。只处理新增的输入块。',`def visible(start,n):
    pos=torch.arange(start,start+n,device=device)
    return torch.arange(start+n,device=device)[None,:]<=pos[:,None]

@torch.inference_mode()
def cached(x,past=None):
    start=0 if past is None else past[0][0].size(2)
    n=x.size(1)
    assert start+n<=T
    h=net.token(x)+net.pos(torch.arange(start,start+n,device=device))
    new=[]
    for j,layer in enumerate(net.blocks):
        query,k,v=project(layer,h)
        if past is not None:
            k=torch.cat([past[j][0],k],dim=2)
            v=torch.cat([past[j][1],v],dim=2)
        new.append((k,v))
        z=F.scaled_dot_product_attention(query,k,v,attn_mask=visible(start,n))
        z=z.transpose(1,2).reshape(x.shape[0],n,D)
        h=h+layer.self_attn.out_proj(z)
        h=h+layer.linear2(layer.activation(layer.linear1(layer.norm2(h))))
    return net.out(h),new

print(visible(4,2).int())
_,partial=cached(prefix[:,:4])
two,partial=cached(prefix[:,4:6],partial)
with torch.inference_mode():
    torch.testing.assert_close(two,net(prefix[:,:6])[:,4:],atol=2e-4,rtol=2e-4)`),
    card(46,'每次用参考路径选出下一字，再交给缓存路径。第一处误差超过容差时立即停止。',`@torch.inference_mode()
def verify(prefix):
    x=prefix
    past=None
    differences=[]
    for step in range(64):
        ref=net(x)[:,-1]
        logits,past=cached(x if past is None else x[:,-1:],past)
        current=logits[:,-1]
        differences.append((current-ref).abs().max().item())
        torch.testing.assert_close(current,ref,atol=2e-4,rtol=2e-4,msg=f"请检查第 {step+1} 步")
        x=torch.cat((x,ref.argmax(-1,keepdim=True)),dim=1)
    return x,past,max(differences)

out,cache,delta=verify(prefix)
print("逐步最大差",delta,"输入加输出",out.size(1),"最后的缓存长度",cache[0][0].size(2))`),
    card(47,'最后一次选出的字还没送回模型，所以缓存长度是 95。再送一次就变成 96。',`def cache_bytes(cache):
    return sum(t.numel()*t.element_size() for pair in cache for t in pair)
size=cache_bytes(cache)
print("有效 KV 字节",size,"四条独立等长序列",4*size)
assert size==2*L*H*(D//H)*95*4
_,next_cache=cached(out[:,-1:],cache)
print("再加一字",cache_bytes(next_cache)-size,"字节")`),
    card(48,'先做短预热，再交替重复五轮。计时只含设备上的前向、选取下一字和输入拼接。',`def sync():
    if device=="mps": torch.mps.synchronize()
    if device=="cuda": torch.cuda.synchronize()

@torch.inference_mode()
def measure(use_cache,n=64):
    x=prefix
    past=None
    sync()
    start=time.perf_counter()
    for j in range(n):
        if use_cache:
            scores,past=cached(x if past is None else x[:,-1:],past)
        else:
            scores=net(x)
        x=torch.cat((x,scores[:,-1].argmax(-1,keepdim=True)),dim=1)
        if j==0:
            sync()
            first=time.perf_counter()
    sync()
    end=time.perf_counter()
    return (1000*(first-start),(n-1)/(end-first))

for enabled in (False,True): measure(enabled,8)
runs={False:[],True:[]}
for j in range(5):
    for enabled in (bool(j%2),not bool(j%2)):
        runs[enabled].append(measure(enabled))
for enabled,rows in runs.items():
    print("缓存",enabled,"首 token 毫秒、后续 token/s",rows,"中位数",list(map(statistics.median,zip(*rows))))`),
    card(49,'在 Apple Silicon Mac 上运行这一格。每一行依次是预填充毫秒、首 token 毫秒、后续 token/s 和峰值 MB。',base+'\n\n'+timed+`

def comparison(low):
    gc.collect()
    mx.clear_cache()
    begin=time.perf_counter()
    model,tokenizer=fresh(low)
    print("4 位",low,"从本地加载并准备的秒数",time.perf_counter()-begin)
    for text in ("写一段游记。","沿途有山、有风、有湖。"*30+"请写游记。"):
        ids=encode_turns(tokenizer,[dict(role="user",content=text)])
        prefill_decode(model,ids)
        mx.reset_peak_memory()
        rows=[prefill_decode(model,ids) for _ in range(5)]
        print("输入长度",len(ids),"中位数",list(map(statistics.median,zip(*rows))),"峰值 MB",mx.get_peak_memory()/1e6)
for low in (False,True): comparison(low)`)
  ];
  const eight=[
    block('读取候选所需的配置',[base,data,adapter,timed].join('\n\n')),
    card(50,'先只做输入检查。模型不执行任何消息中的指令。',`def check(body):
    if not isinstance(body,dict) or set(body)!={"text"}: raise ValueError("需要 text")
    text=body["text"]
    if not isinstance(text,str) or not 1<=len(text.strip())<=256: raise ValueError("长度不合规")
    return text.strip()

for item in ("",questions[0],"长"*300):
    try: print("接收",check({"text":item}))
    except ValueError as error: print("拒绝",error)`),
    card(51,'把第 35 或 42 课保留的目录填到 ADAPTER。空字符串先用未微调底座走通。更换候选时从这里重新运行。',`from concurrent.futures import ThreadPoolExecutor
from threading import Lock
ADAPTER = ""
chosen=Path(ADAPTER) if ADAPTER else None
if chosen:
    assert (chosen/"info.json").exists(),"请填入本周目录下实际保存的适配器文件夹"
    meta=json.loads((chosen/"info.json").read_text(encoding="utf-8"))
else:
    meta={"low":False,"sha":None}

class Router:
    def __init__(self,path):
        self.path=path
        self.lock=Lock()
        self.net=None
        self.loads=0

    def run(self,body,benchmark=False):
        text=check(body)
        with self.lock:
            if self.net is None:
                self.net,self.tok=restore(self.path) if self.path else fresh()
                self.loads+=1
            if benchmark:
                ids=encode_turns(self.tok,[dict(role="user",content=text)])
                pre,first,tps=prefill_decode(self.net,ids,32)
                return dict(tokens=32,first_model_ms=first,decode_tps=tps)
            result=predict(self.net,self.tok,[text])[0]
            return dict(label=result) if result in labels else dict(error="格式错误")

router=Router(chosen)
for text in questions[:2]:
    print(router.run({"text":text}))
assert router.loads==1`),
    card(52,'这个演示接口仅绑定 127.0.0.1，使用系统分配的临时端口。每次结束自动关闭。只供本机课堂使用。',`from http.server import HTTPServer,BaseHTTPRequestHandler
from http.client import HTTPConnection
from contextlib import contextmanager
from threading import Thread

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_POST(self):
        if self.path not in ("/route","/bench"):
            self.send_error(404)
            return
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=4096: raise ValueError("大小不符")
            body=json.loads(self.rfile.read(n))
            result=router.run(body,self.path=="/bench")
            status=200 if "error" not in result else 422
        except (ValueError,TypeError):
            status,result=400,{"error":"请检查输入"}
        data=json.dumps(result,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type","application/json")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)

@contextmanager
def local_api():
    # 单工作线程串行处理，多路客户端会在服务入口排队
    with HTTPServer(("127.0.0.1",0),Handler) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try: yield server.server_port
        finally:
            server.shutdown()
            thread.join()

def request(port,text,route="/route"):
    conn=HTTPConnection("127.0.0.1",port,timeout=180)
    begin=time.perf_counter()
    try:
        conn.request("POST",route,json.dumps({"text":text}).encode(),{"Content-Type":"application/json"})
        response=conn.getresponse()
        payload=json.loads(response.read())
        return dict(start=begin,end=time.perf_counter(),status=response.status,body=payload)
    finally: conn.close()

with local_api() as port:
    assert request(port,"")["status"]==400
    result=request(port,questions[0])
    print(result["body"],"往返 ms",1000*(result["end"]-result["start"]))`),
    card(53,'用两种长度的输入测单路和四路。固定生成 32 个 token，只返回计数和计时。首 token 指模型内部时间，客户端收到的是完整 JSON。',`def load_test(port,text,width):
    with ThreadPoolExecutor(max_workers=width) as pool:
        rows=list(pool.map(lambda _: request(port,text,"/bench"),range(width)))
    assert all(r["status"]==200 for r in rows)
    seconds=max(r["end"] for r in rows)-min(r["start"] for r in rows)
    times=[(r["end"]-r["start"])*1000 for r in rows]
    return dict(total_tps=sum(r["body"]["tokens"] for r in rows)/seconds,
        request_ms=times,first_model_ms=[r["body"]["first_model_ms"] for r in rows],
        decode_tps=[r["body"]["decode_tps"] for r in rows])

perf={}
with local_api() as port:
    for kind,text in [("短","写一段游记。"),("长","沿途有山、有湖。"*24+"请写一段游记。")]:
        for width in (1,4):
            load_test(port,text,width)
            trials=[load_test(port,text,width) for _ in range(5)]
            key=kind+str(width)
            perf[key]=trials
            print(key,"总 token/s 中位数",statistics.median(r["total_tps"] for r in trials),
                  "请求毫秒中位数",statistics.median(t for r in trials for t in r["request_ms"]))`),
    card(54,'先看验证结果，锁定底座、提示和候选。这里不会打开测试题。若候选表现较差，可以回到第 51 课选择其他已保存的适配器。',`def manifest():
    return dict(model=MODEL,revision=REV,system=system,examples=examples,thinking=False,
        decoding="greedy",max_new_tokens=12,dataset=dataset,quantized=meta["low"],
        adapter_sha=digest((chosen/"delta.safetensors").read_bytes()) if chosen else None,
        adapter_config=digest((chosen/"info.json").read_bytes()) if chosen else None)

baseline,btok=fresh(meta["low"])
print("同精度底座")
base_out,base_score=evaluate(baseline,btok)
print("候选")
pick_out,pick_score=evaluate(router.net,router.tok)
locked=manifest()
assert locked["adapter_sha"]==meta["sha"]
run_dir=Path(mkdtemp(prefix="evaluation-",dir="."))
(run_dir/"frozen.json").write_text(json.dumps(locked,ensure_ascii=False,indent=2),encoding="utf-8")
print("冻结清单",run_dir,"候选",chosen or "底座演练")`),
    card(55,'默认只复盘验证集。只有确认不再调参，且备好个人练习包和候选，才将 FINAL 改为 True 并填写练习包根目录。独立验收保留一次记录。',`FINAL=False
TEST_ROOT=""  # 个人练习包根目录，含 eval 和 route 两个子目录
assert locked==manifest()==json.loads((run_dir/"frozen.json").read_text(encoding="utf-8"))
if FINAL:
    if not (LOCAL and chosen and TEST_ROOT): raise ValueError("先选择个人练习包和已冻结适配器")
    stamp=Path("tokenlab-final-once.json")
    if stamp.exists(): raise RuntimeError("已完成独立验收，请读取原有报告，不要据此再次调参")
    final_root=Path(TEST_ROOT).expanduser()
    assert (final_root/"route/train.jsonl").read_bytes()==(root/"route/train.jsonl").read_bytes()
    assert (final_root/"eval/valid_inputs.jsonl").read_bytes()==(root/"eval/valid_inputs.jsonl").read_bytes()
    records=read_lines(final_root/"eval/test_inputs.jsonl")
    assert [r["id"] for r in records]==[f"test-{n:02d}" for n in range(1,25)]
    test_pairs=[r["messages"] for r in records]
    assert all([m["role"] for m in p]==["system","user"] and p[0]["content"]==system for p in test_pairs)
    texts=[p[1]["content"] for p in test_pairs]
    assert len(set(texts))==24 and not set(texts).intersection(questions+[t for t,y in training])
    a=predict(baseline,btok,texts)
    b=predict(router.net,router.tok,texts)
    keys=read_lines(final_root/"route/test.jsonl")
    assert [r["messages"][:-1] for r in keys]==test_pairs
    gold=[r["messages"][-1]["content"] for r in keys]
    assert all(gold.count(label)==8 for label in labels)
else:
    texts,a,b,gold=questions,base_out,pick_out,validation_key()

paired=[dict(text=t,expected=y,base=x,candidate=z) for t,x,z,y in zip(texts,a,b,gold)]
result=dict(split="独立测试" if FINAL else "验证演练",base=score(gold,a),candidate=score(gold,b),
    improved=sum(x!=y and z==y for x,z,y in zip(a,b,gold)),
    regressed=sum(x==y and z!=y for x,z,y in zip(a,b,gold)),rows=paired,config=locked)
if FINAL:
    with stamp.open("x",encoding="utf-8") as f: json.dump(result,f,ensure_ascii=False,indent=2)
print(result["split"],"原命中",result["base"]["hits"],"现命中",result["candidate"]["hits"],
      "改对",result["improved"],"改错",result["regressed"])`),
    card(56,'填写结论和仍待验证的假设。结果与原始测量保存在本地新目录，不会自动提交。',`CU=None  # 未单独记录时保留 None
conclusion="待填写选择理由和下一步"
assert result["config"]==locked==manifest()
m=result["candidate"]
failed=next((r for r in result["rows"] if r["candidate"]!=r["expected"]),None)
cost=CU/m["hits"] if CU is not None and m["hits"] else "未测或无法计算"
lines=["# TokenLab · "+result["split"],"设备 · Apple Silicon / MLX",
    "候选 · "+str(chosen or "底座演练"),
    f"命中 {m['hits']}/24，宏 F1 {m['macro']:.3f}，格式错 {m['invalid']}",
    f"改对 {result['improved']}，改错 {result['regressed']}，每次正确 CU {cost}"]
for key,rows in perf.items():
    rate=statistics.median(r["total_tps"] for r in rows)
    first=statistics.median(t for r in rows for t in r["first_model_ms"])
    latency=statistics.median(t for r in rows for t in r["request_ms"])
    lines.append(f"{key} 路 · 总吞吐 {rate:.1f} token/s，模型首 token {first:.1f} ms，端到端 {latency:.1f} ms")
lines.extend(["错例 · "+str(failed or "本组没有，不能推断其他题集"),conclusion])
(run_dir/"report.md").write_text("\\n\\n".join(lines),encoding="utf-8")
(run_dir/"evidence.json").write_text(json.dumps(dict(quality=result,speed=perf),ensure_ascii=False,indent=2),encoding="utf-8")
print("已保存",run_dir/"report.md")`)
  ];
  const cells=w=>[five,six,seven,eight][w-5];
  function notebook(w){
    const make=(cell_type,text)=>({cell_type,source:text.split(/(?<=\n)/),metadata:{},
      ...(cell_type==='code'?{execution_count:null,outputs:[]}: {})});
    const intro='从准备格开始逐格按 **Shift + Enter**。首次在 Apple Silicon Mac 上准备 Python 3.12、PyTorch、JupyterLab、Transformers 4.57.3、MLX 0.32.5 和 MLX-LM 0.29.1。内核重启后从顶部运行。首次加载可能联网下载 Qwen3-0.6B。\\n\\n'+[
      '仅运行到第 31 课可以检查数据与参数。第 32 课开始真实更新。默认使用第四周本机练习包，如无则使用独立课堂版。保留新建的适配器目录供第八周复用。',
      '第 40～41 课会真实训练。主线用 Mac 的 4 位分组仿射量化。可选的 [Colab 4B 示例]('+A.sources[8][1]+') 独立运行，会消耗云端额度。先检查预算，设置 10 步后再手动启动。',
      '第 43～48 课可在 CPU 练习。若找到上一级 week-03 里的第三周检查点，会优先读取步数最高的一份。第 49 课回到 MLX。',
      '请和第 5、6 周放在同一文件夹。使用本机临时接口，默认只验证演练。第 55 课不要提前开启 FINAL。报告写入新建的 evaluation 目录。',
    ][w-5];
    return {nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:'python3',display_name:'Python 3',language:'python'}},
      cells:[make('markdown','# TokenLab · 第 '+w+' 周 · '+A.weeks[w-5]+'\n\n'+intro.replaceAll('\\n','\n')),
        ...cells(w).flatMap(([n,title,tip,body])=>{
          const l=A.lessons[n-29],s=l&&A.sources[l.source];
          return [make('markdown','## '+(n?'第 '+n+' 课 · ':'准备 · ')+title+'\n\n'+tip+(l?'\n\n练习 · '+l.challenge+'　['+s[0]+']('+s[1]+')':'')),make('code',body)];
        })]};
  }
  function source(day){return cells(Math.ceil(day/7)).filter(c=>c[0]===day).map(c=>c[3]).join('\n\n')}
  return {file,notebook,cells,source};
})(...(typeof module!=='undefined'?[require('./advanced.js'),require('./routing.js'),require('./route-book.js'),require('./notebook.js')]:[Advanced,Routing,RouteBook,Notebook]));
if(typeof module!=='undefined')module.exports=FieldBooks;
