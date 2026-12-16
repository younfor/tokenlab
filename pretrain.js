'use strict';
// CPU reference runs, PyTorch 2.15, notebook cells 15–18. Fixed windows, same seeds.
// Record both losses at step 10 and every 25 steps. No device timings in this data.
const trainingRuns = [
  {
    lr: 0.0005,
    rows: [
      [0,3.80193,3.78476],
      [10,1.30025,1.27895],
      [25,0.90557,0.88593],
      [50,0.8573,0.83988],
      [75,0.82055,0.81476],
      [100,0.78938,0.75175],
      [125,0.73357,0.71222],
      [150,0.69201,0.67038],
      [175,0.63297,0.64432],
      [200,0.63746,0.62507],
      [225,0.61663,0.62301],
      [250,0.62212,0.62564],
      [275,0.61853,0.62788],
      [300,0.60965,0.61816],
      [325,0.61625,0.62864],
      [350,0.61533,0.63836],
      [375,0.594,0.63751],
      [400,0.60477,0.63669],
      [425,0.59688,0.66155],
      [450,0.61589,0.66304],
      [475,0.59796,0.65366],
      [500,0.60777,0.6537],
    ],
    samples: {"0":"小猫早上在山猫小米傍清鱼树米晨鱼家","10":"小猫早上在河边吃米。小鸭晚上在园里","100":"小猫早上在路边吃鱼。小猫晚上在路边","500":"小猫早上在园里吃鱼。小狗傍晚在园里"},
  },
  {
    lr: 0.0001,
    rows: [
      [0,3.80193,3.78476],
      [10,2.73595,2.71854],
      [25,1.90245,1.87723],
      [50,1.22548,1.18376],
      [75,1.01261,0.97454],
      [100,0.93891,0.9062],
      [125,0.90073,0.87407],
      [150,0.8796,0.8572],
      [175,0.85826,0.84603],
      [200,0.85588,0.83889],
      [225,0.82878,0.82763],
      [250,0.82329,0.80946],
      [275,0.80762,0.79691],
      [300,0.8092,0.77839],
      [325,0.79127,0.76343],
      [350,0.75999,0.74715],
      [375,0.73142,0.72824],
      [400,0.72091,0.70311],
      [425,0.67658,0.67555],
      [450,0.66548,0.65125],
      [475,0.65326,0.64471],
      [500,0.63662,0.63175],
    ],
    samples: {"0":"小猫早上在山猫小米傍清鱼树米晨鱼家","100":"小猫早上在山上吃草。小羊晚上在路边","500":"小猫早上在路边吃鱼。小狗午后在园里"},
  },
];
const Pretrain = (() => {
  const modes = [
    ['看句子', '分组', '编号', '对齐', '滑动'],
    ['一层', '四层', '加宽', '输出'],
    ['猜字', '算损失', '算梯度', '更新'],
    ['0 步', '10 步', '100 步', '500 步'],
    ['训练集', '加验证集', '找最低点', '做对照'],
    ['训练中', '保存', '断线', '恢复', '续训'],
    ['提示', '首字', '续写', '提速'],
  ];
  const titles = [
    '先留出一组考题', '从字到分数', '这次的答案是“鱼”', '用同一句话检查进步',
    '哪一步更值得保留？', '模型还记得吗？', '把一次生成拆成两段',
  ];
  const index = () => state.day - 14;
  function current() {
    state.pretrain ||= {};
    return state.pretrain[state.day] ||= { stage: 0, reached: 0, rate: 0, point: 500 };
  }
  const format = n => n.toLocaleString('en-US');
  const stat = (label, value) => `<div><span>${label}</span><strong>${value}</strong></div>`;
  const stats = (...pairs) => '<div class="pt-stats">' + pairs.map(pair => stat(...pair)).join('') + '</div>';
  const small = text => `<div class="pt-caption">${text}</div>`;
  function option(field, value, label, selected) {
    return `<button data-act="ptOption" data-field="${field}" data-value="${value}" aria-pressed="${selected}">${label}</button>`;
  }
  function params(layers, width) {
    const blocks = layers * (12 * width ** 2 + 13 * width);
    return { blocks, total: blocks + (37 * 2 + 128 + 2) * width };
  }
  function logistic(rate) {
    const grad = -0.5, score = -rate * grad;
    const prob = 1 / (1 + Math.exp(-score));
    return { grad, score, prob, loss: -Math.log(prob) };
  }
  const best = run => run.rows.reduce((a, b) => a[2] < b[2] ? a : b);
  const measurement = gap => ({ first: 200, total: 200 + 4 * gap, tps: 1000 / gap });
  const places = ['河边', '树下'];
  function scene(tree) {
    const place = tree
      ? '<path fill="#5ac3a1" d="M99 56a20 20 0 0 1-7-38 19 19 0 0 1 36 5 17 17 0 0 1-4 33Z"/><path d="M111 70V30m0 22 11-11m-11 4-8-8" stroke="#176e67"/>'
      : '<path fill="#8bc8ff" d="M0 61Q25 54 56 61T120 59T174 61V82H0"/><path d="M90 67h20m8 6h18m-96 0h17" stroke="#fff"/><path fill="#f49960" d="M109 48q-14-15-27 0 13 14 27 0l10 6V42Z"/><circle cx="90" cy="47" r="1.6" fill="#132a5f"/>';
    return `<svg class="pt-scene" viewBox="0 0 154 80" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
      <circle cx="134" cy="21" r="10" fill="#ffcf68"/><path d="M0 61Q35 37 65 57T154 50V80H0" fill="${tree?'#93d7bc':'#bbd3fd'}"/>
      ${place}<g stroke="#283b68" fill="#fff">
      <path d="M42 70C30 70 19 63 16 53Q12 45 19 45L32 55"/>
      <path d="M26 68Q25 39 46 39T64 68Q57 73 46 70T26 68Z"/>
      <path d="M24 30 25 9 39 19Q46 17 53 19L68 9 67 31C81 60 14 61 24 30Z"/>
      <path d="M36 33v2m21-2v2m-15 6q4 4 8 0M39 63v6m14-6v6" fill="none"/>
      </g></svg>`;
  }
  function data(s) {
    const split = s.stage > 0;
    if (s.stage < 2) {
      return [`<div class="pt-pair">${places.map((place, i) =>
        `<div class="pt-postcard ${i ? 'mint' : ''}"><div>${scene(i)}<b>${split ? (i ? '验证集 · 48 句' : '训练集 · 336 句') : '句子 ' + (i ? 'B' : 'A')}</b></div>
        <p>小猫早上在<mark>${place}</mark>吃鱼。</p>
        <span>${split ? (i ? '只检查答案，参数保持原样' : '猜完对答案，再修改参数') : (i ? '换了地点，答案还是“鱼”' : '这次小猫在河边')}</span></div>`).join('')}</div>
        ${split ? '<div class="pt-ratio"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' + small('每 8 句留出 1 句 · 两个集合没有完全相同的句子') : ''}`,
        split ? '训练集用来练习，验证集用来检查。模型练过“河边”这句，能否在“树下”也猜对？' : '两句话只差一个地点。如果全用来练习，就很难分清模型是记住了句子，还是能处理没见过的组合。'];
    }
    const text = '小猫早上在河边吃鱼。';
    const start = s.stage === 4 ? (s.offset ?? 4) : 0;
    const source = [...text].map((c, i) => `<span class="${s.stage === 2 || (i >= start && i < start + 4) ? 'read' : i === start+4 ? 'answer' : ''}">${c}${s.stage === 2 ? '<small>'+i+'</small>' : ''}</span>`).join('');
    function strip(label, off) {
      return `<div class="pt-strip"><b>${label}</b>${[...text.slice(start + off, start + off + 4)].map(c=>'<span>'+c+'</span>').join('')}</div>`;
    }
    return [`<div class="pt-board">
      ${small(s.stage === 2 ? '第一句 · 上面是字，下面是编号' : '蓝色是输入，绿色是紧接着的字')}
      <div class="pt-letters">${source}</div>
      ${s.stage === 2 ? stats(['整句', '10 个 token'], ['训练词表', '37 项']) : strip('输入', 0) + strip('答案', 1)}
      ${s.stage === 4 ? '<div class="pt-options">'+[0,1,2,3,4,5].map(n=>option('offset', n, '第 '+(n+1)+' 格', start===n)).join('')+'</div>' : ''}
    </div>`, s.stage === 2 ? '这次每个字和句号都占一个编号。同一个“猫”出现在别的句子里，仍然用编号 1。' :
      '看最后一列。读完“'+text.slice(start,start+4)+'”，下一个字要猜“'+text[start+4]+'”。' + (start===4 ? '窗口里已经没有“猫”了，模型少了一条关键线索。' : '另外三列也各出了一道题。')];
  }
  function architecture(s) {
    const d = s.stage < 2 ? 128 : 256, layers = s.stage ? 4 : 1;
    const { total, blocks } = params(layers, d);
    return [`<div class="pt-board">
      <div class="pt-model">
        <div><span>输入</span><b>4 段 × 128 字</b></div>
        <div class="pt-stack">${Array.from({length:layers}, (_,i)=>`<strong style="width:${d===128 ? 76 : 100}%">第 ${i+1} 层 · ${d} 维</strong>`).join('')}</div>
        <div><span>每个位置</span><b>37 个分数</b></div>
      </div>
      ${s.stage === 3 ? stats(['批量','4 段'],['每段','128 个位置'],['每个位置','37 个候选']) :
        stats(['每头维度',d/4],['各层参数合计',format(blocks)],['全模型参数',format(total)])}
      </div>`, [
        '一层里有 4 个头，每头读 32 维。先记住总参数量，再多叠三层。',
        '现在有四套独立的参数。输入词表和最后的输出层仍然只需要一套。',
        '宽度翻倍后，大矩阵的行和列都变长，层内参数接近原来的四倍。现在就是笔记本的配置。',
        '输出形状是 [4, 128, 37]。生成时取最后一个位置，比较 37 个分数就能选下一个字。',
      ][s.stage]];
  }
  function gradient(s) {
    const rate = s.lr ?? 1, r = logistic(rate), updated = s.stage === 3;
    const prob = updated ? r.prob : 0.5;
    return [`<div class="pt-board">
      <h3>小猫吃<span class="pt-slot">？</span></h3>
      ${[prob,1-prob].map((p,i)=>`<div class="pt-bar"><b>${i?'草':'鱼'}</b><div><i style="width:${100*p}%"></i></div><strong>${pct(p)}</strong></div>`).join('')}
      ${stats(['鱼的分数',updated?r.score.toFixed(2):'0.00'],['损失',s.stage?(updated?r.loss:Math.log(2)).toFixed(3):'待计算'],['更新前梯度',s.stage>=2?'−0.50':'待反传'])}
      ${updated?'<div class="pt-options">学习率'+[0.2,1,2].map(n=>option('lr',n,n,rate===n)).join('')+'</div>':''}
      </div>`, ['两种答案机会一样。先看看模型给正确答案一半概率时，损失是多少。',
      '希望“鱼”的概率接近 100%。当前损失约 0.693，下一步看看该往哪个方向改。',
      '梯度是负的，分数往上调会让损失下降。现在还没更新，所以概率仍是 50%。',
      '分数从 0 变成 '+r.score.toFixed(2)+'，选“鱼”的概率从 50% 提高到 '+pct(r.prob)+'。切换学习率，每次都从 0 重新算。'][s.stage]];
  }
  function training(s) {
    const step = [0,10,100,500][s.stage], run = trainingRuns[0];
    const [, train, valid] = run.rows.find(r=>r[0]===step);
    const sample = run.samples[step];
    return [`<div class="pt-board">
      ${small('CPU 实验回放 · 学习率 0.0005 · 没有连接云端 GPU')}
      <div class="pt-prompt"><span>小猫早上在</span>${esc(sample.slice(5))}</div>
      <div class="pt-meter"><i style="width:${step/5}%"></i></div>
      ${stats(['累计训练位置',format(step*512)],['训练损失',train.toFixed(3)],['验证损失',valid.toFixed(3)])}
      </div>`, ['随机初始化的模型会写出不连贯的字。蓝色部分是固定提示，后面是模型自己续写的内容。',
      '10 步后，句子已经像样了，但小猫吃的是“米”。两种损失都降了，模型还要继续练。',
      '已经能接出“路边吃鱼”。这只是一个例子，检查新句子要同时看验证损失。',
      '点“PyTorch 代码”查看 Mac 指引。在本机笔记本中运行到第 18 课第二格，先把目标步数留在 10。'][s.stage]];
  }
  function curve(s) {
    const run = trainingRuns[s.rate], show = s.stage > 0;
    const [step, train, valid] = run.rows.find(r=>r[0]===s.point);
    const low = best(run);
    const zoom = s.stage >= 2;
    const rows = zoom ? run.rows.filter(r=>r[0]>=100) : run.rows;
    const [minX,minY,maxY] = zoom ? [100,0.55,1] : [0,0.5,4];
    const x = n => 42 + 502 * (n-minX)/(500-minX);
    const y = v => 177 - 160 * (v-minY)/(maxY-minY);
    const series = (i,color) => `<polyline fill="none" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.5" points="${rows.map(r=>x(r[0])+','+y(r[i])).join(' ')}"/><circle cx="${x(step)}" cy="${y(i===1?train:valid)}" r="5.5" fill="${color}" stroke="var(--card)" stroke-width="2"/>`;
    const ticks = zoom ? [100,200,300,400,500] : [0,100,200,300,400,500];
    return [`<div class="pt-board">
      <div class="pt-legend"><b>训练 ${train.toFixed(3)}</b>${show ? '<b>验证 '+valid.toFixed(3)+'</b>':''}<span>第 ${step} 步</span></div>
      <svg viewBox="0 0 572 212" role="img" aria-label="CPU 记录，横轴为训练步数，纵轴为平均损失">
        ${(zoom?[0.6,0.7,0.8,0.9,1]:[1,2,3,4]).map(v=>`<path d="M42 ${y(v)}H544" stroke="var(--line)"/><text x="32" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
        ${ticks.map(n=>`<text x="${x(n)}" y="202" text-anchor="middle">${n}</text>`).join('')}
        <path d="M${x(step)} 12V178" stroke="var(--muted)" stroke-dasharray="4 4"/>
        ${series(1,'var(--accent)')}${show?series(2,'var(--green)'):''}
      </svg>
      ${small('CPU 记录 · '+(zoom?'已放大第 100 至 500 步':'横轴为训练步数，纵轴为损失')+' · 学习率 '+run.lr)}
      <div class="pt-options">${ticks.map(n=>option('point',n,n+' 步',step===n)).join('')}</div>
      ${s.stage===3?'<div class="pt-options">学习率'+trainingRuns.map((r,i)=>option('rate',i,r.lr,s.rate===i)).join('')+'</div>':''}
      </div>`, ['蓝线表示练习材料上的损失。越往下越好。只看这条线，能知道它在新句子上表现如何吗？',
      '绿色是留出句子的损失。两条线开头一起下降。点几个步数，再放大后半段。',
      '绿色最低点在第 300 步。再点第 500 步，验证损失升高了，训练损失却略有下降。这是可能过拟合的信号。',
      '学习率 '+run.lr+' 的验证损失最低点在第 '+low[0]+' 步，约 '+low[2].toFixed(3)+'。固定同一步数，切换两种学习率试试。'][s.stage]];
  }
  function resume(s) {
    const active = s.live?.step ?? null;
    const saved = Boolean(s.checkpoint);
    return [`<div class="pt-board">
      ${small('网页实训 · 第 14 课的 192 参数 GPT · 固定整批 SGD')}
      <div class="pt-storage">
        <div>${icon('lab')}<span>运行中的模型</span><b>${active===null?'已断开':'第 '+active+' 步'}</b></div>
        <div>${icon('save')}<span>网页检查点</span><b>${saved?'第 100 步':'还没保存'}</b></div>
      </div>
      ${s.stage===4 ? stats(['续训损失',s.loss.toFixed(5)],['连续训练',s.reference.toFixed(5)]) : small(saved?'已保留权重、学习率和步数。此例的 SGD 没有动量。':'已在浏览器里训练 100 步。点保存，留下这一刻的权重。')}
      </div>`, ['想象现在要关闭笔记本。先把当前状态保存下来，才能从这里继续。',
      '检查点已放进网页实验记录。下一步只模拟断开这个小模型，不会碰你的网络或 Colab。',
      '运行状态已清空。检查点还在，恢复时不用重新跑前 100 步。',
      '回到了第 100 步。接下来只更新 10 次，并与从头连跑 110 步的结果对照。',
      Math.abs(s.loss-s.reference)<1e-10?'两次结果一致。笔记本里的 AdamW 还需要保存优化器和抽样状态，断线前记得把文件下载下来。':'结果有差异，先检查恢复的权重、步数和学习率。'][s.stage]];
  }
  function speed(s) {
    const count = [0,1,5,5][s.stage], gap = s.stage < 3 ? 100 : s.gap ?? 50;
    const m = measurement(gap);
    return [`<div class="pt-board">
      ${small('续写取自第 500 步 · 毫秒数为教学示例，不代表设备实测')}
      <div class="pt-prompt"><span>小猫早上在</span>${trainingRuns[0].samples[500].slice(5,5+count)}</div>
      <div class="pt-time">${[...'园里吃鱼。'].map((ch,i)=>`<div class="${i<count?'lit':''}"><b>${i<count?ch:'·'}</b><span>${i<count?(200+gap*i)+' ms':'—'}</span></div>`).join('')}</div>
      ${stats(['首字等待',count?'200 ms':'—'],['后续耗时',count>1?(m.total-200)+' ms':'—'],['后续速度',count>1?m.tps+' token/s':'—'])}
      ${s.stage===3?'<div class="pt-options">后续间隔'+[50,100,200].map(n=>option('gap',n,n+' ms',gap===n)).join('')+'</div>':''}
      </div>`, ['提示已经准备好。从现在开始计时，第一个新字出现时停一下。',
      '第一个新字“园”用了 200 毫秒。只有一个新字，还不能计算后续生成速度。',
      '共生成 5 个新字。首字之后，4 个字花了 0.4 秒，所以每秒生成 10 个字。',
      '首字还是等了 200 毫秒。后面 4 个字只用了 '+(m.total-200)+' 毫秒，速度是 '+m.tps+' token/s。用笔记本测自己的设备。'][s.stage]];
  }
  function render() {
    const i = index(), s = current(), labels = modes[i];
    if (i === 5 && !s.stage && !s.live) s.live = { step: 100, lr: 0.2, w: TinyGPT.train(100, 0.2).w };
    const [graphic, hint] = [data, architecture, gradient, training, curve, resume, speed][i](s);
    const steps = labels.map((l, n) => `<button data-act="${n===s.stage+1 ? 'ptNext' : 'ptStep'}" data-value="${n}" ${n===s.stage?'aria-current="step"':''} ${n!==s.stage+1 && (n>s.reached || i===5)?'disabled':''}>${l}</button>`).join('');
    return head(titles[i], '', s.stage===labels.length-1?'实验完成':'第 '+(s.stage+1)+' / '+labels.length+' 步') +
      `<div class="pt-lab"><div class="pt-steps" aria-label="实验步骤">${steps}</div>
      ${graphic}<div aria-live="polite">${explain(hint)}</div></div>`;
  }
  function next() {
    const s = current(), label = weekThree[index()].steps[s.stage];
    return label ? btn('ptNext',label) : btn('tab','查看原理','book','primary','data-value="1"');
  }
  function move(action, field, value) {
    const s = current(), i = index();
    if (action==='ptOption') {
      s[field] = value;
    } else {
      const n = action==='ptNext' ? s.stage+1 : value;
      if (action==='ptNext' && Number.isFinite(value) && n!==value) return;
      if (n<0 || n>=modes[i].length || (action==='ptStep' && (n>s.reached || i===5))) return;
      s.stage = n;
      s.reached = Math.max(n, s.reached);
      if (i===4) {
        s.rate = Number(n===3);
        s.point = n===2 ? best(trainingRuns[0])[0] : 500;
      }
      if (i===5) {
        if (n===1) s.checkpoint = structuredClone(s.live);
        if (n===2) delete s.live;
        if (n===3) s.live = structuredClone(s.checkpoint);
        if (n===4) {
          const result = TinyGPT.train(10, s.live.lr, s.live.w);
          s.live.step += 10;
          s.loss = result.history[10].loss;
          s.reference = TinyGPT.train(110, s.live.lr).history[110].loss;
        }
      }
      if (i===6 && n===3) s.gap=50;
      if (n===modes[i].length-1) state.tried[state.day] = true;
    }
    save();
    const oldY = $('#lessonFoot').getBoundingClientRect().top;
    $('#content').innerHTML = render();
    footer();
    const selector = action==='ptOption' ? '[data-field="'+field+'"][data-value="'+value+'"]' :
      Number.isFinite(value) ? '.pt-steps [aria-current]' : '.footnav button';
    $(selector)?.focus({preventScroll:true});
    if (action==='ptNext' && !Number.isFinite(value) && oldY < window.innerHeight && $('#lessonFoot').getBoundingClientRect().bottom>window.innerHeight)
      $('#lessonFoot').scrollIntoView({block:'nearest'});
  }
  function reset() {
    delete state.pretrain[state.day];
  }
  function macGuide(day) {
    const focus = [
      '运行第 15 课。先检查训练集 336 句、验证集 48 句和词表 37 项。',
      '运行第 16 课。看到 mps 和 3,211,264 个参数，就可以继续。',
      '运行第 17 课。确认反传后分数仍是 0，更新后“鱼”的概率约为 62%。',
      '先运行到第 18 课第二格，保留 TARGET = 10。要到 100 步，只改 TARGET 并重跑这一格。',
      '运行第 19 课，把自己的两条损失曲线和网页 CPU 参考曲线对照。',
      '先保存 .pt。重启后只跑第 15、16 课和第 18 课第一格，再到第 20 课第二格填文件名，恢复并训练 10 步。',
      '模型训练好或恢复后再运行第 21 课。先预热，然后分别记录三次首字等待和后续速度。',
    ][day-15];
    return `<ol class="pt-mac">
      <li><b>打开本机笔记本</b><span>若已配置，在访达按 ⇧⌘G，输入 <code>~/TokenLab</code>，双击「启动第三周.command」。保留终端窗口。</span></li>
      <li><b>用 Shift + Enter 逐格运行</b><span>${focus}</span></li>
      <li><b>确认使用 Apple GPU</b><span>第 16 课自动选设备。第 18 课显示下面这行，说明模型和训练数据都在苹果 GPU 上。</span>
      <code class="pt-device">模型 mps:0 · 输入 mps:0 · 目标 mps:0</code></li>
    </ol>
    <details class="pt-setup"><summary>首次配置 Mac，或没有启动文件</summary>
      <p>已配置的电脑直接使用原来的笔记本，避免覆盖已有练习。第一次使用时先安装原生版本的 Python 3.12，下载下方的整周笔记本。在终端依次运行下面的命令。</p>
      <pre>mkdir -p ~/TokenLab/week-03
cd ~/TokenLab
python3.12 -m venv .venv
.venv/bin/python -m pip install torch numpy matplotlib jupyterlab ipykernel
cp -n ~/Downloads/tokenlab-week3.ipynb week-03/</pre>
      <p>以后只需执行这一行。如果下载到了其他位置，先把笔记本移到 <code>~/TokenLab/week-03</code>。</p>
      <pre>cd ~/TokenLab/week-03 &amp;&amp; ../.venv/bin/jupyter-lab tokenlab-week3.ipynb</pre>
      <p>看到 cpu 也能完成短练习。使用苹果芯片时，确认 JupyterLab 是从上述环境启动的，设备选项保持 <code>DEVICE = "auto"</code>。换设备后先重启内核再从头运行。</p>
    </details>`;
  }
  function codePage() {
    const day = state.day+1;
    const section = Notebook.cells.filter(([n])=>n===day).map(([,title,tip,code])=>
      `<p class="pt-intro">${esc(tip)}</p><div class="codebar"><span>${esc(title)}</span></div><pre class="python" tabindex="0"><code>${highlight(code)}</code></pre>`).join('');
    return head('在 Mac 上练习','第三周共用一本笔记本。网页展示实验和参考数据，真正的训练在 JupyterLab 里运行。','','') +
      macGuide(day) +
      `<div class="actionrow pt-actions">${btn('ptDownload','下载整周笔记本','save')}
      <a class="btn plain" href="${Notebook.colab}" target="_blank" rel="noopener">在 Colab 打开</a>
      ${btn('copy','复制本课','copy','soft')}</div>` +
      section + explain('<strong>动手练习</strong>　'+weekThree[index()].challenge);
  }
  function records() {
    const lr = state.pretrain?.[16]?.lr ?? 1;
    const gap = state.pretrain?.[20]?.gap ?? 50;
    const notes = [
      '训练 336 句、验证 48 句。先分组再切窗口。',
      '四层、四头、宽度 256，词表 37 项，共 3,211,264 个参数。',
      `二选一，SGD 学习率 ${lr} 时，“鱼”的概率从 50% 变成 ${pct(logistic(lr).prob)}。`,
      'CPU 教学回放，固定提示。'+[0,100,500].map(n=>n+' 步“'+trainingRuns[0].samples[n]+'”').join('，'),
      trainingRuns.map(run=>'学习率 '+run.lr+'，验证损失最低记录在第 '+best(run)[0]+' 步（'+best(run)[2].toFixed(3)+'）').join('。'),
      '网页小模型从第 100 步恢复，再训练 10 步。'+(state.pretrain?.[19]?.loss ? '训练损失 '+state.pretrain[19].loss.toFixed(5)+'。' : ''),
      `示例计时，首字 200 ms，后续每字 ${gap} ms 时为 ${measurement(gap).tps} token/s。设备实测请另记。`,
    ];
    return notes.map((note,i)=>state.tried[i+14]?'第 '+(i+15)+' 课 · '+note:'').filter(Boolean);
  }
  function summary() {
    const rows=records();
    return rows.length ? '\n\n### 第三周网页实验与参考结果\n\n- '+rows.join('\n- ') : '';
  }
  function report() {
    const rows=records();
    return rows.length ? '<details><summary>第三周网页实验 · '+rows.length+' / 7</summary>'+rows.map(row=>'<p>'+esc(row)+'</p>').join('')+'</details>' : '';
  }
  return { render, next, move, reset, codePage, summary, report, measurement, params, logistic, best };
})();
if (typeof module !== 'undefined') module.exports = { Pretrain, trainingRuns };
