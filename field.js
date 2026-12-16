'use strict';
// A lab returns the values for one selected setting. Measured and illustrative
// data are kept separate; no browser exercise calls a model or a service.
const Field = ((A,R,rep) => {
  const math=(id,i)=>{
    const set=A.cases[id-29].settings[i];
    const fig=(name,value,unit,rows,explain,kind='bars')=>({name,value,unit,rows,explain,kind});
    const list=(names,values)=>names.map((n,j)=>[n,values[j]]);
    const bits=[16,8,4][i], records=[1,2,4][i];
    switch(id){
      case 29:{
        const r=R.score(R.questions.map(([,k])=>R.labels[k]),rep.few);
        const row=r.matrix[i], hit=row[i];
        return fig('漏判',8-hit,'/ 8',list(R.names,row.slice(0,3)),['直接答的八条都答对了。','五条需要查记录的消息被直接回答。','六条被直接回答，两条被送去查记录。'][i]);
      }
      case 30:{
        const on=[[1,1,1,1,1],[0,0,0,1,1],[1,1,1,0,0]][i];
        return fig('参与损失',on.reduce((a,b)=>a+b),'个片段',list(['规则','示例','用户','标签','结束'],on),'蓝色表示在这里学习输出。浅色仍作为上下文可见。','chips');
      }
      case 31:{
        const r=[2,8,32][i],n=r*2048;
        return fig('可训练参数',n.toLocaleString('en-US'),'个',list(['A  ·  1024 × '+r,'B  ·  '+r+' × 1024'],[n/2,n/2]),'原矩阵有 1,048,576 个数。现在只需训练原来的 1/'+(1048576/n)+'。','rank');
      }
      case 32:{
        const a=Number(i>0),b=Number(i===1);
        return fig('初始增量',a*b,'',list(['A','B','A 的梯度','B 的梯度'],[a,b,b,a]),'上游梯度取 1，A 和 B 的梯度分别是 '+b+' 和 '+a+'。');
      }
      case 33:{
        const loss=[[2.5,1.6,.9,.4],[2.5,2.5,2.5,2.5],[2.5,1.4,.8,.8]][i];
        return fig('末次损失',loss.at(-1),'',list(['第 1 轮','第 2 轮','第 3 轮','第 4 轮'],loss),'每轮使用同一组题。损失总共下降了 '+(loss[0]-loss.at(-1)).toFixed(1)+'。','columns');
      }
      case 34:{
        const f=[.48,.62,.56];
        return fig('验证宏 F1',f[i],'',list(['第 1 轮','第 2 轮','第 3 轮'],f),'第 '+(i+1)+' 轮累计更新 '+((i+1)*18)+' 步，训练损失 '+[.9,.5,.3][i]+'。','columns');
      }
      case 35:
        return fig('重载后核对',i===2?3:0,'/ 3 题',list(['先追问','查记录','直接答'],[0,1,2].map(()=>Number(i===2))),['存在文件不代表能恢复。','损失不能说明加载后是否一致。','三条固定问题，重载前后的回复逐条相同。'][i],'chips');
      case 36:
        return fig('理想权重体积',600*bits/8,'MB',list(['16 位','8 位','4 位'],[1200,600,300]),'600,000,000 × '+bits+' 位 ÷ 8。暂不计额外存储。');
      case 37:{
        const levels=[4,16,256][i],v=Math.round(.37*(levels-1))/(levels-1);
        return fig('还原误差',Math.abs(v-.37).toFixed(5),'',list(['原值','还原值'],[.37,+v.toFixed(5)]),'最近的整数码为 '+Math.round(.37*(levels-1))+'，再除以 '+(levels-1)+'。');
      }
      case 38:
        return fig('更新范围',['全层','仅旁路','无'][i],'',list(['底座 W','旁路 A','旁路 B'],[[1,1,1],[0,1,1],[0,0,0]][i]),'蓝色代表能更新，浅色代表已冻结。','chips');
      case 39:
        return fig('一次更新',records*2,'条样本',Array.from({length:records},(_,j)=>['第 '+(j+1)+' 次',2]),'每次装 2 条，累计 '+records+' 次才更新一次。','batch');
      case 40:{
        const use=[1.5,2.6,3.4];
        return fig('当前用量',use[i],'GB',list(['加载','前向','首次更新'],use),use[i]>3?'超过 3 GB 预算。':'仍有 '+(3-use[i]).toFixed(1)+' GB 余量。','columns');
      }
      case 41:{
        const seconds=[6,4,3][i],ram=[1.9,2.7,3.8][i];
        return fig('训练吞吐',1200/seconds,'token/s',list(['批量 1','批量 2','批量 4'],[200,300,400]),'1200 个输入 token 用了 '+seconds+' 秒。峰值 '+ram+' GB，'+(ram>3?'超出预算。':'符合预算。'));
      }
      case 42:
        return fig('变量数',[2,1,1][i],'项',list(['参数量','位宽','适配器'],[[1,1,0],[0,1,0],[0,0,1]][i]),'蓝色表示两组之间发生变化的条件。','chips');
      case 43:{
        const wait=[90,160,420][i];
        return fig('首 token',wait,'ms',list(['预填充','解码 1','解码 2','解码 3'],[wait,20,20,20]),'简化时间线没有排队，后续三个 token 另需 60 ms。','timeline');
      }
      case 44:
        return fig('本步新算',[4,1,0][i],'个位置',list(['小','猫','吃','鱼'],[[1,1,1,1],[0,0,0,1],[0,0,0,0]][i]),['蓝色全部重算，浪费了缓存。','前三格复用，只算“鱼”的新 K、V。','新字还没有 K、V，不能全部跳过。'][i],'chips');
      case 45:
        return fig('可见范围',[1,5,6][i],'个位置',list(['0','1','2','3','4','5'],[[0,0,0,0,1,0],[1,1,1,1,1,0],[1,1,1,1,1,1]][i]),['看不到前文。','蓝色从 0 到 4，位置 5 被挡住。','下标 5 还在未来，这会泄漏信息。'][i],'chips');
      case 46:
        return fig('能否发现差异',i===2?'发现':'漏过','',list(['鱼 · 原版','鱼 · 缓存','草 · 原版','草 · 缓存'],[3,3,1,2]),['两版第一个字都选“鱼”，这里看不到第二名的变化。','两段话最后都可能是“小猫吃鱼”，看不到中间分数。','“草”的分数从 1 变成 2，最大差为 1。'][i]);
      case 47:
        return fig('对应长度',records*64,'个位置',list(['64 个位置','128 个位置','256 个位置'],[.5,1,2]),'每个位置 8 KiB。256 的列只是容量推算，第三周模型窗口上限为 128。');
      case 48:
        return fig('计算方式',['11 ÷ 0.7','10 ÷ 0.5','11 ÷ 0.5'][i],'',list(['首个 token','后续 10 个'],[200,500]),['把首 token 的等待混进来了。','0.7 − 0.2 秒里跨过十个间隔。','分子多算了第一个 token。'][i],'timeline');
      case 49:{
        const ms=[210,175,380][i];
        return fig('首 token',ms,'ms',list(['高精度短句','4 位短句','4 位长句'],[35,46,48]),'条形代表后续 token/s。当前组合'+(ms<=250?'满足':'超过')+' 250 ms 上限。');
      }
      case 50:{
        const n=[0,9,300][i];
        return fig('输入长度',n,'字',list(['当前字符数','长度上限'],[n,256]),['去掉空白后没有内容。','长度合规，可以分类。','先请用户缩短内容。'][i]);
      }
      case 51:{
        const costs=[[0,600,600,600],[0,600,100,100],[500,100,100,100]][i];
        return fig('加载次数',i?1:3,'次',list(['启动','请求一','请求二','请求三'],costs),'示例加载需 500 ms，每次生成需 100 ms。图中单位为毫秒。','columns');
      }
      case 52:
        return fig('已经完成',[1,2,4][i],'/ 4 条',list(['请求一','请求二','请求三','请求四'],[.5,1,1.5,2]),'条形表示从提交到完成所需的秒数。当前观察时刻为 '+[.5,1,2][i]+' 秒。');
      case 53:
        return fig('选用的算式',['32 ÷ 2','128 ÷ 2','128 ÷ 1'][i],'',list(['请求一','请求二','请求三','请求四'],[32,32,32,32]),['只算了一条的输出。','四条都算进分子，分母是整组用时。','漏掉了后半段时间。'][i],'batch');
      case 54:
        return fig('当前用途',['更新参数','选择候选','最终验收'][i],'',list(['训练 72','验证 24','测试 24'],[0,1,2].map(k=>Number(k===i))),['训练集用于拟合。','验证集可以反复比较候选。','在方案确定前保留这批题。'][i],'chips');
      case 55:
        return fig('计算方式',['14 + 5','14 + 5 − 2','14 − 2'][i],'',list(['一直对','改对','改错','一直错'],[12,5,2,5]),['漏算了改错的两道。','现在有 12 道一直对，5 道新答对。','漏算了新增的五道。'][i]);
      case 56:{
        const hits=[14,18,16],ms=[380,470,290];
        return fig('命中数',hits[i],'/ 24',list(['底座','LoRA','量化版'],hits),'单次延迟 '+ms[i]+' ms。'+(hits[i]>=17?'两项都合格。':'质量未达标。'));
      }
      default: throw Error('unknown lesson '+set);
    }
  };
  const day=()=>state.day+1;
  function current(){
    state.field ||= {};
    const j=day()-29;
    return state.field[j] ||= {step:0, pick:(A.cases[j].target+1)%3, guess:null, compared:false};
  }
  function diagram(v){
    const maximum=Math.max(1,...v.rows.map(r=>r[1]));
    const items=v.rows.map(([name,n],k)=>{
      const width=100*n/maximum;
      if(v.kind==='chips')return `<div class="${n?'lit':''}">${esc(name)}</div>`;
      if(v.kind==='batch')return `<div><b>${n}</b>${esc(name)}</div>`;
      if(v.kind==='columns')return `<div><b>${n}</b><i><em style="height:${width}%"></em></i>${esc(name)}</div>`;
      return `<div><span>${esc(name)}</span><i><em style="width:${width}%"></em></i><b>${n}</b></div>`;
    }).join('');
    return `<div class="fd-scene"><div class="fd-value"><small>${v.name}</small><b>${v.value}</b><span>${v.unit}</span></div>
      <div class="fd-graph ${v.kind}">${items}</div></div>`;
  }
  const nav=(field,val)=>`data-act="field" data-field="${field}" data-value="${val}"`;
  const proof=id=>[29,31,32,36,37,39,47].includes(id)?(id===29?'第四周 · Mac 课堂实测':'课堂计算'):'教学示例 · 非设备实测';
  // Put all the evidence needed for a first answer above the choices.
  function prompt(id,settings){
    if(id===29){
      const r=R.score(R.questions.map(([,k])=>R.labels[k]),rep.few);
      return `<div class="fd-evidence"><small>加三个示例后 · 每格是一题，绿色表示答对</small>
        ${settings.map((name,i)=>`<div class="fd-hits"><b>${name}</b>${r.rows.filter(x=>x.row===i).map(x=>`<i class="${x.row===x.col?'yes':''}"></i>`).join('')}<span>${r.classes[i].tp} / 8</span></div>`).join('')}</div>`;
    }
    const tables={
      33:['四轮训练的损失',['2.5 → 1.6 → 0.9 → 0.4','2.5 → 2.5 → 2.5 → 2.5','2.5 → 1.4 → 0.8 → 0.8']],
      34:['训练损失 / 验证宏 F1',['0.90 / 0.48','0.50 / 0.62','0.30 / 0.56']],
      40:['各阶段的内存用量',['1.5 GB','2.6 GB','3.4 GB']],
      41:['处理 1200 个输入 token · 耗时和峰值内存',['6 秒 · 1.9 GB','4 秒 · 2.7 GB','3 秒 · 3.8 GB']],
      43:['从提交到模型给出第一个 token',['90 ms','160 ms','420 ms']],
      49:['首 token 延迟 / 后续每秒生成数',['210 ms / 35','175 ms / 46','380 ms / 48']],
      50:['接口允许 去掉首尾空白后保留 1～256 个字符',['0 字','9 字','300 字']],
      56:['同一组 24 道题 · 命中和延迟',['14 题 · 380 ms','18 题 · 470 ms','16 题 · 290 ms']],
    };
    if(tables[id]){
      const [label,values]=tables[id];
      return `<div class="fd-evidence"><small>${label}</small>${values.map((v,i)=>`<div class="fd-fact"><span>${settings[i]}</span><b>${v}</b></div>`).join('')}</div>`;
    }
    const note={
      30:'规则、示例、用户问题、标签、结束符，哪几项要计分？',
      31:'两个小矩阵的形状分别为 1024 × r 和 r × 1024。',
      32:'设增量为 A × B，上游梯度为 1，B 的梯度等于 A。',
      36:'1 字节等于 8 位，1 MB 按 100 万字节计算。',
      37:'在 0 和 1 之间等距划分，取最接近 0.37 的刻度。',
      45:'此前缓存下标为 0 至 3，新增的两个位置分别为 4 与 5。',
      46:'两组分数分别是 [3, 1] 和 [3, 2]，第一项都排第一。',
      47:'4 层 × 4 个头 × 每头 64 个数，键和值各一份，每个数 4 字节。',
      52:'请求同时进入，同一时刻模型只处理一条。'
    }[id];
    return `<div class="fd-art" aria-hidden="true">${art(id)}</div>`+(note?`<p class="fd-caption">${note}</p>`:'');
  }
  function view(){
    const id=day(), s=current(), {question,settings,why,target}=A.cases[id-29];
    const v=math(id,s.pick);
    const step=['先判断','动手对照','记住结论'];
    const options=settings.map((text,k)=>`<button ${nav('pick',k)} aria-pressed="${s.step>0 && k===s.pick}"><small>${'ABC'[k]}</small>${esc(text)}</button>`).join('');
    const feedback=s.guess===target?'第一次就选对了。':'你第一次选了「'+settings[s.guess]+'」。';
    const hint=s.step===0?'先选一个答案，再切换条件，看图里的数字怎么变。':
      s.step===1?(s.compared?'已经比较过两种情况。点「看结论」核对最初的判断。':'再选一个不同的选项进行比较。'):
      feedback+' '+why;
    return head(['先猜一猜','只改一个条件','回到最初的问题'][s.step],'',s.step===2?'实验完成':'第 '+(s.step+1)+' / 3 步')+
      `<div class="pt-lab fd-lab"><div class="pt-steps">${step.map((x,k)=>`<button ${nav('step',k)} ${s.step===k?'aria-current="step"':''} ${k>s.step?'disabled':''}>${x}</button>`).join('')}</div>
      <div class="fd-panel"><div class="fd-kicker">${proof(id)}</div><h3>${esc(question)}</h3>
      ${s.step===0?prompt(id,settings):diagram(v)}
      <div class="fd-options">${options}</div>
      ${s.step===1?`<div aria-live="polite" class="fd-caption">${esc(v.explain)}</div>`:''}
      ${s.step===2?`<div class="fd-solution">答案 · ${esc(settings[target])}</div>`:''}</div>
      ${explain(esc(hint))}${s.step===2?`<p class="fd-caption">动手做 · ${esc(A.lessons[id-29].challenge)}</p>`:''}
      ${id===56 && s.step===2?graduation():''}</div>`;
  }
  function art(id){
    const k=Math.floor((id-29)/7);
    const captions=[['原始权重','低秩旁路','更新输出'],['高精度','分组压缩','低位底座'],['前缀','KV 缓存','下一字'],['请求','本地推理','评测记录']][k];
    const shapes=[
      '<rect x="7" y="6" width="50" height="50" rx="5"/><path d="M20 6v50M32 6v50M44 6v50M7 18h50M7 31h50M7 44h50"/>',
      '<rect x="6" y="5" width="12" height="52" rx="3"/><rect x="26" y="24" width="32" height="12" rx="3"/>',
      '<path d="M7 24 32 10l25 14-25 14zM7 33l25 14 25-14M7 42l25 14 25-14"/>',
      '<path d="M8 20h48M8 31h48M8 42h48"/><rect x="18" y="7" width="28" height="48" rx="5"/>',
      '<rect x="7" y="6" width="50" height="50" rx="5"/><path d="M32 6v50M7 31h50"/>',
      '<rect x="4" y="13" width="16" height="36" rx="5"/><rect x="24" y="13" width="16" height="36" rx="5"/><rect x="44" y="13" width="16" height="36" rx="5"/>',
      '<path d="M8 14v34c0 12 48 12 48 0V14M8 31c0 12 48 12 48 0"/><ellipse cx="32" cy="14" rx="24" ry="9"/>',
      '<path d="M31 6q1 25 25 25-24 2-25 25Q30 33 6 31 30 30 31 6Z"/>',
      '<rect x="6" y="8" width="52" height="38" rx="9"/><path d="M14 46v11l15-11M17 21h30M17 30h20"/>',
      '<rect x="12" y="6" width="40" height="50" rx="6"/><path d="M22 19h20M22 28h20M22 39l7 7 13-12"/>',
    ];
    return [[0,1,2],[0,3,4],[5,6,7],[8,2,9]][k].map((num,j)=>`<div><svg viewBox="0 0 64 64" fill="currentColor" fill-opacity=".09" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${shapes[num]}</svg>${captions[j]}</div>`).join('<i></i>');
  }
  function move(field,value){
    const s=current(),j=day()-29;
    if(field==='pick' && [0,1,2].includes(value)){
      if(s.step===0){s.guess=value;s.compared=false}
      else if(s.pick!==value)s.compared=true;
      s.step=1; s.pick=value;
    } else if(field==='step'){
      if(value===0)reset();
      else if(value===1 && s.step===2)s.step=1;
      else if(value===2 && s.compared){
        s.step=2;s.pick=A.cases[j].target;tried();
      }
    }
    save();render();
    if(field==='pick')document.querySelector(`.fd-options [data-value="${value}"]`)?.focus({preventScroll:true});
  }
  function next(){
    const s=current();
    if(s.step===2)return btn('tab','查看原理','book','primary','data-value="1"');
    if(s.step===1 && s.compared)return btn('field','看结论','','primary','data-field="step" data-value="2"');
    return btn('field',s.step?'换一个条件':'选择答案','','soft',s.step?
      `data-field="pick" data-value="${(s.pick+1)%3}"`:'data-field="focus"');
  }
  function reset(){if(state.field)delete state.field[day()-29]}
  function ref(){
    const [label,url]=A.sources[A.lessons[day()-29].source];
    return `<div class="fd-reference">延伸阅读　<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ${icon('book')}</a></div>`;
  }
  function codePage(){
    const id=day(),week=Math.ceil(id/7), start=week*7-6;
    const cells=FieldBooks.cells(week);
    const intro=week===7?'前六课用 PyTorch 核对小 GPT，第 49 课用 MLX 比较 Qwen。':week===8?'只在本机提供临时接口。第 55 课默认演练，不会自动打开独立测试集。':'沿用第四周 Qwen3-0.6B 权重。MLX 练习需要 Apple Silicon Mac。';
    const links=week===6?`<a class="btn plain" href="${A.sources[8][1]}" target="_blank" rel="noopener">可选 · Colab 4B 示例</a>`:'';
    return head('第 '+id+' 课 · Mac 实操',intro,'','')+
      `<ol class="pt-mac"><li><b>打开第 ${week} 周笔记本</b><span>访达按 ⇧⌘G，前往 <code>~/TokenLab</code>，双击「启动进阶课程.command」，选择 <code>tokenlab-week${week}.ipynb</code>。</span></li>
      <li><b>从第一格逐格运行到第 ${id} 课</b><span>按 Shift + Enter。内核重启后从准备格重新运行。同一环境中换周时先关闭旧内核，训练产生的文件保存在当前练习目录。</span></li></ol>
      <div class="actionrow pt-actions">${btn('fieldBook','下载第 '+week+' 周笔记本','save')+links+btn('copy','复制本课','copy','soft')}</div>
      ${week===6?'<p class="fd-caption">Colab 入口是独立的 Unsloth 示例。使用 GPU 可能消耗额度，先看余额，手动设为 10 步。Mac 主线不依赖 Colab。</p>':''}
      <details class="pt-setup"><summary>首次配置 Mac 与本周准备代码</summary>
      <p>Apple Silicon Mac 上使用 Python 3.12。已有课堂环境时跳过创建虚拟环境。把四本笔记本放在同一个新文件夹，启动 JupyterLab 后从第 ${start} 课开始。</p>
      <pre>python3.12 -m venv ~/TokenLab/.venv
source ~/TokenLab/.venv/bin/activate
python -m pip install torch jupyterlab transformers==4.57.3 mlx-lm==0.29.1 mlx==0.32.5
jupyter lab</pre>${cells.filter(c=>!c[0]).map(code).join('')}</details>`+
      cells.filter(c=>c[0]===id).map(code).join('')+explain(esc(A.lessons[id-29].challenge))+ref();
  }
  function code([,name,tip,body]){
    return `<p class="pt-intro">${esc(tip)}</p><div class="codebar"><span>${esc(name)}</span></div><pre class="python" tabindex="0"><code>${highlight(body)}</code></pre>`;
  }
  const fields=[['choice','选择哪个版本'],['hardware','设备与精度'],['score','命中数 / 题数'],['ttft','首 token 延迟（ms）'],['rate','单路与四路吞吐（token/s）'],['cost','本次 CU 与成本'],['failure','一个失败案例和下一次改进']];
  function graduation(){
    return `<section class="fd-report"><h3>我的毕业报告</h3><p>只填写自己的结果。留空的项目导出为“未测”。内容留在当前浏览器。</p>
      ${fields.map(([k,title])=>`<label>${title}<input data-final="${k}" maxlength="500" value="${esc(state.graduation?.[k]||'')}" placeholder="未测"></label>`).join('')}
      ${btn('fieldReport','导出毕业报告','save')}</section>`;
  }
  function thesis(){
    return '## 我的毕业报告\n\n'+fields.map(([k,label])=>'- '+label+'　'+(state.graduation?.[k]?.trim()||'未测')).join('\n');
  }
  function records(){
    return A.lessons.flatMap((l,j)=>state.tried[28+j]?['第 '+(29+j)+' 课 · '+l.name+'　'+l.core]:[]);
  }
  function summary(){
    const rows=records();
    return (rows.length?'\n\n### 第五至八周 · 网页实验\n\n- '+rows.join('\n- '):'')+
      (state.graduation?'\n\n'+thesis():'');
  }
  function report(){
    const rows=records();
    return rows.length?`<details><summary>第五至八周 · ${rows.length} / 28</summary>${rows.map(t=>'<p>'+esc(t)+'</p>').join('')}</details>`:'';
  }
  return {math,view,move,next,reset,ref,summary,report,codePage,thesis,graduation};
})(typeof module!=='undefined'?require('./advanced.js'):Advanced,
   typeof module!=='undefined'?require('./routing.js'):Routing,
   typeof module!=='undefined'?require('./replay.js'):Replay);
if(typeof module!=='undefined') module.exports=Field;
