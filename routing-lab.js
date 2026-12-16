'use strict';
const RouteLab = ((R) => {
  const methods = ['只给规则','加三个示例'];
  const versions = ['zero','few'];
  const q = R.questions;
  const labels = [...R.names,'格式错'];
  const original = {
    dataset:R.dataset, model:R.model, revision:R.revision, questions:q.map(([text])=>text),
    system:R.system, examples:R.examples, device:'mps:0', dtype:'torch.float16',
    thinking:false, do_sample:false, max_new_tokens:12, zero:Replay.zero, few:Replay.few,
  };
  let imported;
  const reference = R.compare(original);
  const day = () => state.day + 1;
  const current = () => {
    state.route ||= {};
    return state.route[state.day] ||= {stage:0, reached:0, mode:1, temp:1, k:5, p:1, item:0, cell:8, picks:[]};
  };
  const caption = text => `<div class="pt-caption">${text}</div>`;
  const options = (...items) => `<div class="pt-options">${items.join('')}</div>`;
  const attr = (field,value) => `data-act="route" data-field="${field}" data-value="${value}"`;
  const option = (key,value,name,selected) =>
    `<button ${attr(key,value)} aria-pressed="${value===selected}">${name}</button>`;
  const stats = (...pairs) => `<div class="pt-stats">${pairs.map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div>`;
  const modes = s => options(...methods.map((name,i)=>option('mode',i,name,s.mode)));
  const board = (...parts) => `<div class="pt-board rt-board">${parts.join('')}</div>`;
  const sample = (i, reveal=false) => `<div class="rt-question"><small>消息 ${two(i+1)} / 24</small><strong>${esc(q[i][0])}</strong>${reveal?`<span>应选「${labels[q[i][1]]}」 · ${esc(q[i][2])}</span>`:''}</div>`;
  const raw = row => `<span class="rt-result ${row.col===row.row?'yes':'no'}">${esc(row.value || '（空回复）')}</span>`;
  const dots = (r) => `<div class="rt-dots" role="img" aria-label="答对 ${r.hits} 题，格式错 ${r.invalid} 题">${r.rows.map(x=>`<i class="${x.col===3?'bad':x.col===x.row?'ok':''}"></i>`).join('')}</div>`;
  const stages = [
    ['认识模型','读入内存','输入问题','检查回复'],
    ['原话','分词','套模板','总长度'],
    ['原始分数','温度','Top-K','Top-P'],
    ['先看规则','第一题','第二题','第三题'],
    ['同一道题','只给规则','加入示例','前后对照'],
    ['看总分','看分布','查原题','算 F1'],
    ['定规则','看总分','找错题','留基线'],
  ];
  const titles = ['一条回复是怎么来的？','找出多出来的 12 个编号','从分数到下一字','你来当分拣员','多举例就一定好吗？','追踪漏掉的消息','哪种提示值得保留？'];
  function model(s) {
    const n = s.stage;
    const trace = ['预训练权重','Apple GPU','对话输入','生成结果'];
    const value = ['Qwen3-0.6B','mps:0','22 个 token',Replay.response];
    const points = trace.map((name,i)=>`<div class="${i===n?'active':i<n?'passed':''}"><i>${icon(['book','spark','code','check'][i])}</i><span>${name}</span><b>${i<=n?esc(value[i]):'待查看'}</b></div>`).join('');
    const details = [
      `<div class="rt-model"><div class="rt-chip" aria-hidden="true">${Array.from({length:36},(_,i)=>`<i style="--i:${(i*13)%17}"></i>`).join('')}</div><div><small>QWEN 3　/　0.6B</small><strong>约 5.96 亿个参数</strong><span>上周的小 GPT 有 321 万个参数</span></div></div>`,
      stats(['实际参数',Replay.count.toLocaleString('en-US')],['权重精度','FP16'],['所在设备','mps:0']),
      `<div class="rt-question"><small>用户消息</small><strong>${Replay.tokens.join('')}</strong><span>猜一猜，它只会写一个 8 吗？</span></div>`,
      `<div class="rt-question"><small>用户要求 · 只回答数字</small><strong>${esc(Replay.response)}</strong><span>算对了，但它多写了算式。</span></div>`,
    ];
    return [board(details[n],`<div class="rt-flow">${points}</div>`,caption('Mac 离线实测回放 · 网页无需下载模型')),
      ['这次直接使用训练好的权重。点「读取权重」，看看它被加载到了哪里。','mps:0 代表模型在 Apple GPU 上。模型文件已经缓存，下次只要重新加载。','这行字经过聊天模板后变成 22 个编号。下一课会拆开看。','答对内容和遵守输出格式是两件事。第 25 课起，我们会把格式也算进分数。'][n]];
  }
  function tokens(s) {
    const n = s.stage;
    const tiles = Replay.tokens.map((v,i)=>`<span>${v}<small>${Replay.ids[i]}</small></span>`).join('');
    const template = esc(Replay.template).replace(Replay.tokens.join(''),`<mark>${Replay.tokens.join('')}</mark>`);
    return [board(n<2 ? `<div class="rt-question"><small>用户原话</small><strong>${Replay.tokens.join('')}</strong></div>`:
      `<pre class="rt-template">${template}</pre>`,
      n===1?`<div class="rt-tokens">${tiles}</div>`:'',
      n===2?caption('高亮的是原话。其余标记和换行来自模板。'):'',
      n===3?`<div class="rt-ids" aria-label="完整输入的 22 个 token">${Replay.prompt_ids.map((id,i)=>`<i class="${i>=3 && i<13?'user':''}" title="${id}"></i>`).join('')}</div>`+
        stats(['原话',10],['模板额外增加',12],['合计',22]):''),
      ['先猜“回答”会用一个编号还是两个。','这里“回答”对应 102104。上下两行分别是片段和真实编号。','在 assistant 后面看到空的思考标签，是这个版本关闭思考时的模板格式。','绿色 10 个是用户正文，蓝色 12 个来自模板。计算输入长度时两部分都要算。'][n]];
  }
  function sampling(s) {
    const n=s.stage, temp=n>0?s.temp:1, k=n>1?s.k:5, p=n>2?s.p:1;
    const probs=R.distribution(temp,k,p);
    const controls = (key,name,values,value) => options(name,...values.map(x=>option(key,x,x,value)));
    return [board(`<strong>小猫爱吃<span class="pt-slot">？</span></strong>`,
      n>0?controls('temp','温度 T',[0.5,1,2],temp):'',
      n>1?controls('k','Top-K',[1,3,5],k):'',
      n>2?controls('p','Top-P',[0.5,0.8,1],p):'',
      [...'鱼肉饭草糖'].map((word,i)=>`<div class="rt-bar"><b>${word}</b><span>${R.logits[i].toFixed(1)}</span><div><i style="width:${pct(probs[i])}"></i></div><b>${probs[i]?pct(probs[i]):'淘汰'}</b></div>`).join(''),
      caption('五个示意分数 · 保留 '+probs.filter(Boolean).length+' 项 · 蓝条表示最终概率')),
      ['中间的小数是示意分数。分数经过 softmax，变成右侧的概率。','点 0.5，再点 2。温度调高，低分候选也有了更多机会。','试试只留 3 个。被删掉的概率会分给留下的候选。','先试 T = 1、K = 5、P = 0.8。累加到第三个才够 80%，所以保留鱼、肉、饭。正式评测会关闭采样。'][n]];
  }
  function classify(s) {
    const i = Math.min(s.stage,2), done = s.stage===3;
    const last = s.stage-1;
    const buttons = labels.slice(0,3).map((label,j)=>`<button ${attr('pick',j)}><b>${label}</b><small>${R.labels[j]}</small></button>`);
    const cards = done ? [0,1,2].map(k=>`<div class="rt-line"><b>${labels[q[k][1]]}</b>${esc(q[k][0])}</div>`).join('') :
      sample(i)+`<div class="rt-choose">${buttons.join('')}</div>`;
    const feedback = s.stage ? `上一题「${esc(q[last][0])}」你选了${labels[s.picks[last]]}。${s.picks[last]===q[last][1]?'选对了！':'应选“'+labels[q[last][1]]+'”。'}${q[last][2]}` :
      '先看关键信息够不够。缺对象就追问，要实时数据就查记录，靠题面或常识就能解决的直接答。';
    return [board(done?`<strong>你答对了 ${s.picks.filter((x,k)=>x===q[k][1]).length} / 3 题</strong>`:'',cards),feedback];
  }
  function compare(s) {
    const n=s.stage, i=n===3?s.item:0;
    const examples = R.examples.map(([msg,y])=>`<div class="rt-line"><b>${y}</b>${esc(msg)}</div>`).join('');
    const pair = reference.results.map((r,j)=>`<div><small>${methods[j]}</small>${raw(r.rows[i])}</div>`).join('');
    return [board(n===3?options(...[0,3,1].map((k,j)=>option('item',k,['改对了','反而错了','格式变了'][j],i))):'',
      n<=2?`<details class="rt-rule"><summary>同一条系统规则 · 展开查看</summary><p>${esc(R.system)}</p></details>`:'',
      n===2?examples:'',sample(i,n===3),
      n===1?raw(reference.results[0].rows[i]):n===2?caption('三个示例放在问题之前，不提供本题答案。'):n===3?`<div class="rt-pair">${pair}</div>`:''),
      ['这里用相同版本的 Qwen 和相同的贪心解码。先看看只给规则会怎样。','它自创了一个英文标签。哪怕意思接近，只要不在指定的三个标签中就算错。','给每一类各举一个例子。它们只出现在提示里，模型权重保持原样。','绿色表示答对，红色表示未通过。点上方三种变化，看看示例能解决什么问题。'][n]];
  }
  function matrix(s,r) {
    const grid = r.matrix.map((row,j)=>`<b>${labels[j]}</b>`+row.map((count,k)=>
      `<button class="${j===k?'hit':count?'miss':''}" ${attr('cell',4*j+k)} aria-pressed="${s.stage===2 && s.cell===4*j+k}" aria-label="应${labels[j]}，预测${labels[k]}，${count} 题">${count}</button>`).join('')).join('');
    const row=Math.floor(s.cell/4),col=s.cell%4;
    const items=r.rows.filter(x=>x.row===row && x.col===col);
    const focus=items.find(x=>x.i===s.item)||items[0];
    const chart = `<div class="rt-grid"><small>应选 ↓</small>${labels.map(t=>' <b>'+t+'</b>').join('')}${grid}</div>`;
    if (s.stage===1) return chart + caption('点任一格查看原题，绿色对角线表示答对。');
    return chart + `<div class="rt-focus"><b>${labels[row]} → ${col===3?'格式错':'预测为'+labels[col]} · ${items.length} 题</b>
      ${focus?options(...items.map(x=>option('item',x.i,'第 '+(x.i+1)+' 题',focus.i)))+sample(focus.i,true)+raw(focus):caption('这一格没有题目。点有数字的格子看看。')}</div>`;
  }
  function breakdown(s) {
    const r = reference.results[s.mode], n=s.stage;
    const row=Math.floor(s.cell/4);
    const c=r.classes[row];
    const detail = n===0 ? dots(r)+caption('绿色是答对，灰色是错分，红色是格式错。') :
      n<3 ? matrix(s,r) : `<div class="rt-f1">${r.classes.map((v,i)=>option('category',i,labels[i]+' '+v.f1.toFixed(3),row)).join('')}</div>`+
        stats([labels[row]+' · 答对 TP',c.tp],['误判成它 FP',c.fp],['漏掉它 FN',c.fn])+
        `<b>F1 = ${2*c.tp} ÷ (${2*c.tp} + ${c.fp} + ${c.fn}) = ${c.f1.toFixed(3)}</b>`+
        caption('三类等权平均 · 宏平均 F1 = '+r.macro.toFixed(3));
    return [board(modes(s),stats(['答对',r.hits+' / 24'],['准确率',pct(r.accuracy)],['格式错',r.invalid]),detail),
      ['先切换两种提示。加了示例，格式错误都消失了。它能分清每一种消息了吗？','左侧看应选的类别，顶部看模型的预测。点一个格子，就能看到对应的原题。','试试「加三个示例」下的最后一行。8 个需要追问的问题，6 个被直接回答，另 2 个被送去查询。','点选类别，看看 TP、FP 和 FN。只要一题都没答对，这一类的 F1 就是 0。'][n]];
  }
  const pairScore = (r,i) => `<div><small>${methods[i]}</small><strong>${r.hits} / 24</strong>${dots(r)}<span>格式错 ${r.invalid}　·　宏 F1 ${r.macro.toFixed(3)}</span></div>`;
  function baseline(s) {
    const n=s.stage, {results,winner}=imported?.scores || reference;
    const title=imported?'已导入本次预测 · 仅当前页面有效':'Mac 实测回放 · 课堂版 24 题';
    const loader = `<div class="rt-upload">${caption(title)}<label><input type="file" id="route-file" accept="application/json,.json">导入课堂 JSON</label>
      ${imported?option('restore',0,'恢复回放'):''}</div>`;
    let detail;
    if (n===0) detail = `<div class="rt-question"><small>Qwen3-0.6B　/　关闭思考　/　贪心解码</small><strong>24 道题 × 2 种提示</strong><span>每次最多生成 12 个 token，只有三个英文标签算有效。</span></div>`;
    if (n===1) detail=`<div class="rt-pair">${results.map(pairScore).join('')}</div>`+caption('两组题目和顺序相同。绿色代表答对，红色代表格式错，灰色代表错分。');
    if (n===2) {
      const r=results[s.mode], wrong=r.rows.filter(x=>x.row!==x.col);
      const item=wrong.find(x=>x.i===s.item)||wrong[0];
      detail=modes(s)+caption('共 '+wrong.length+' 道错题 · 点题号查看两次预测')+
        (item ? options(...wrong.map(x=>option('item',x.i,two(x.i+1),item.i)))+sample(item.i,true)+
        `<div class="rt-pair">${results.map((a,j)=>`<div><small>${methods[j]}</small>${raw(a.rows[item.i])}</div>`).join('')}</div>`:caption('全部答对。保留独立测试集做最终验收。'));
    }
    if (n===3) {
      const r=results[winner];
      detail=`<div class="rt-question"><small>选定的提示 · ${methods[winner]}</small><strong>宏平均 F1　${r.macro.toFixed(3)}</strong><span>命中 ${r.hits} / 24　·　格式错 ${r.invalid}</span></div>`+
        stats(...r.classes.map((v,i)=>[labels[i]+' F1',v.f1.toFixed(3)]))+
        options(btn('routeSave','下载基线与错题','save'));
    }
    return [board(loader,detail),['先约定选择顺序。优先看宏平均 F1，其次看命中数、格式错误数，仍然相同就选较短的提示。网页只在本地读取课堂版 classroom-v1.json。','两组使用相同的题。对照上方两个分数，选择一组你想继续改进的提示。','看一道错题，猜它是没遵守格式，还是没有分清任务。你会补充什么示例？','保留这份 JSON。下周用同样的提示、题目和解码设置，看看 LoRA 能否改善最弱的一类。'][n]];
  }
  function view() {
    const s=current(), i=day()-22;
    const [scene,hint]=[model,tokens,sampling,classify,compare,breakdown,baseline][i](s);
    const steps=stages[i].map((l,k)=>`<button ${attr('stage',k)} ${k===s.stage?'aria-current="step"':''} ${k>s.reached && (i===3 || k>s.stage+1)?'disabled':''}>${l}</button>`).join('');
    return head(titles[i],'',s.stage===3?'实验完成':'第 '+(s.stage+1)+' / 4 步')+
      `<div class="pt-lab rt-lab"><div class="pt-steps" aria-label="实验步骤">${steps}</div>${scene}<div aria-live="polite">${explain(hint)}</div></div>`;
  }
  function next() {
    const s=current();
    if (s.stage===3) return btn('tab','查看原理','book','primary','data-value="1"');
    if (day()===25) return `<span class="pt-caption">请在上面选一个类别</span>`;
    return btn('route',weekFour[day()-22].steps[s.stage],'','primary',`data-field="stage" data-value="${s.stage+1}"`);
  }
  function move(field,value) {
    const s=current();
    if (field==='pick' && day()===25 && s.stage<3) {
      s.picks[s.stage]=value;
      s.stage++;
    } else if (field==='stage') {
      if (value<0 || value>3 || (value>s.reached && (day()===25 || value>s.stage+1))) return;
      s.stage=value;
      if (day()===24 && s.stage===3 && s.reached<3) s.p=0.8;
    } else if (field==='restore') {
      imported=undefined;
      s.item=0;
    } else if (field==='category') s.cell=value*4+value;
    else if (['temp','k','p','mode','cell','item'].includes(field)) {
      s[field]=value;
      if (field==='cell' && s.stage===1) s.stage=2;
    }
    s.reached=Math.max(s.stage,s.reached);
    if (s.stage===3) tried();
    save();
    render();
    const focus=document.querySelector(`.rt-lab button[data-field="${field}"][data-value="${value}"]`);
    if (field!=='pick') focus?.focus({preventScroll:true});
  }
  function reset() {
    if (day()===28) imported=undefined;
    delete state.route[state.day];
  }
  function codePage() {
    const n=day();
    const section=RouteBook.cells.filter(([k])=>n===k).map(([,name,tip,code])=>
      `<p class="pt-intro">${esc(tip)}</p><div class="codebar"><span>${esc(name)}</span></div><pre class="python" tabindex="0"><code>${highlight(code)}</code></pre>`).join('');
    const goals=['看到 mps:0 或 cpu，再运行第二格检查回复。','比较正文 10 个编号和套模板后的 22 个编号。','只改一个参数，再按 Shift + Enter。','先保留 USE_LOCAL = False，做课堂版的题。','核对两次最后一条消息相同。','检查试算结果，命中和格式错误各 1 道。','跑完两组各 24 题，再运行最后一格。在实验里导入 classroom-v1.json。'];
    return head('用自己的 Mac 跑第 '+n+' 课','网页展示课堂回放。真正的模型在 JupyterLab 里运行。','','')+
      `<ol class="pt-mac"><li><b>打开第四周</b><span>已配置时，在访达按 ⇧⌘G，输入 <code>~/TokenLab</code>，双击「启动第四周.command」。保留终端窗口。</span></li>
      <li><b>从第 22 课开始，逐格按 Shift + Enter</b><span>已跑过的格子在同一内核中不用重跑。若提示变量未定义，重启内核并从第一格运行到当前课。</span></li>
      <li><b>今天的检查点</b><span>${goals[n-22]}</span></li></ol>
      <details class="pt-setup"><summary>首次配置 Mac · 已配置可跳过</summary>
      <p>安装 Python 3.12 后，先下载整周笔记本，把它放进 ~/TokenLab/week-04。首次加载需要联网下载约 1.5 GB。已有第三周环境时跳过创建虚拟环境那一行。</p>
      <pre>mkdir -p ~/TokenLab/week-04
python3.12 -m venv ~/TokenLab/.venv
source ~/TokenLab/.venv/bin/activate
python -m pip install torch jupyterlab transformers==4.57.3
cd ~/TokenLab/week-04
jupyter lab tokenlab-week4.ipynb</pre></details>
      <div class="actionrow pt-actions">${btn('routeBook','下载整周笔记本','save')}${btn('copy','复制本课','copy','soft')}</div>`+
      section+explain('<strong>动手练习</strong>　'+weekFour[n-22].challenge);
  }
  async function importFile(file) {
    if (!file) return;
    try {
      if (file.size>100000) throw Error();
      const data=JSON.parse(await file.text());
      const scores=R.compare(data);
      if (day()!==28 || state.tab!==0) return;
      imported={scores,zero:data.zero,few:data.few,device:data.device,dtype:data.dtype};
      const s=current();
      s.stage=1; s.reached=Math.max(1,s.reached); s.item=0;
      render();
      toast('已在本页重新计分，刷新后恢复课堂回放');
    } catch {
      toast('文件不匹配，请使用课堂版生成的 classroom-v1.json');
    }
  }
  function exportRun() {
    const {results,winner}=imported?.scores || reference;
    const metrics = results.map(r=>({hits:r.hits,accuracy:r.accuracy,invalid:r.invalid,macro:r.macro,
      matrix:r.matrix,f1:Object.fromEntries(r.classes.map((c,i)=>[R.labels[i],c.f1]))}));
    const errors=results[winner].rows.filter(x=>x.row!==x.col).map(x=>({
      question:q[x.i][0],expected:R.labels[x.row],actual:x.value}));
    const data={...original,metrics:{zero:metrics[0],few:metrics[1]},errors,baseline:versions[winner]};
    if (imported) Object.assign(data,{zero:imported.zero,few:imported.few,device:imported.device,dtype:imported.dtype});
    download('tokenlab-baseline.json',JSON.stringify(data,null,2),'application/json');
  }
  function records() {
    const notes=['模型参数约 5.96 亿，注意检查回复格式。','正文 10 个 token，完整提示 22 个。','示意采样先用温度，再按 K 和 P 筛选。',
      '三道消息分别对应直接答、查记录、先追问。','对比零样本与三条示例。','点混淆矩阵，找出被漏掉的消息。',
      '课堂回放 · '+reference.results.map((r,i)=>methods[i]+' '+r.hits+'/24，宏 F1 '+r.macro.toFixed(3)).join('。')+'。'];
    return notes.map((t,i)=>state.tried[21+i]?'第 '+(22+i)+' 课 · '+t:'').filter(Boolean);
  }
  function summary() {
    const lines=records();
    return lines.length?'\n\n### 第四周网页实验与参考结果\n\n- '+lines.join('\n- '):'';
  }
  function report() {
    const lines=records();
    return lines.length?'<details><summary>第四周网页实验 · '+lines.length+' / 7</summary>'+lines.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'';
  }
  return {view,next,move,reset,codePage,importFile,exportRun,summary,report};
})(Routing);
