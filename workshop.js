'use strict';

const Workshop = (() => {
  const m = TinyGPT;
  const fmt = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n);
  const marks = [0, 1, 30, 120];
  const settings = [
    {
      title: '原值和改动量', init: { skip: 1, gain: 1 },
      steps: [
        ['skip', 0, '断开直连', '盯住第一项。去掉原来的 2，只留下子层的改动量，输出会变成多少？'],
        ['gain', 0, '子层调到 0', '断开直连，让子层也停止输出。观察最后一行和梯度。', { skip: 0 }],
        ['skip', 1, '恢复直连', '让子层保持为零，只恢复直连。比较输入和输出。', { gain: 0 }],
      ],
      done: '试着把系数调到 2，看看两条路径的梯度能否相互抵消。',
    },
    {
      title: '一个字的四个特征', init: { sample: 0 },
      steps: [
        ['sample', 1, '整体加 10', '先看最后一行的四个数。现在给输入的每一项都加 10。'],
        ['sample', 2, '换成相同值', '输入变成四个 3。先猜分母会不会等于零，再检查保护项。'],
        ['sample', 0, '还原输入', '回到原始输入，看看均值和方差各是多少。'],
      ],
      done: '平移不会改变标准化结果。试试把每个值乘 3，留意方差的变化。',
    },
    {
      title: '四维输入，八维中间层', init: { active: 0, reverse: 0 },
      steps: [
        ['active', 1, '打开 ReLU', '跟踪第二个特征 −1 和它的相反数。打开 ReLU，哪一项能通过？'],
        ['reverse', 1, '输入取反', '打开激活，互换正数和负数。哪几个中间分量仍然亮着？', { active: 1 }],
        ['active', 0, '关闭 ReLU', '保留取反的输入，去掉非线性。比较输入和最终输出的倍数。', { reverse: 1 }],
      ],
      done: '再打开激活，比较两个相反输入的输出。它们还是一对相反数吗？',
    },
    {
      title: '跟着“吃”走一遍', init: { view: 0, causal: 1 },
      steps: [
        ['view', 1, '接上前馈层', '先看“小猫吃鱼”的第三个字。注意力读过前文后，“吃”的第一个数会怎样变？'],
        ['view', 2, '换句尾做对照', '沿用上一步的结果，再加一次。这次的改动来自前馈层。', { causal: 1 }],
        ['causal', 0, '关闭遮罩', '关掉遮罩，看看模型能不能提前读到最后一个字。', { view: 2 }],
        ['causal', 1, '恢复遮罩', '把答案重新挡住，比较两句话里的“吃”。', { view: 2 }],
      ],
      done: '两次加法和遮罩实验都做过了，可以随时切换步骤回看。',
    },
    {
      title: '两句话的训练实验', init: { run: 0, animal: 0 },
      steps: [
        ['run', 1, '训练 1 步', '先记下初始损失。用两条训练句做一次前向、反传和参数更新。'],
        ['run', 2, '训练到 30 步', '检查模型是否开始偏向“鱼”和“草”。此时它能稳定地区分两种动物吗？'],
        ['run', 3, '训练到 120 步', '继续更新模型。留意训练曲线，比较两个候选的概率差。', { animal: 0 }],
        ['animal', 1, '换成小兔推理', '固定第 120 步的权重，只把“小猫吃”换成“小兔吃”，观察预测。', { run: 3 }],
      ],
      done: '两条提示都来自训练集。导出学习记录，对照四个检查点的损失和最后一字的预测。',
    },
  ];
  const index = () => state.day - 9;
  const get = () => {
    state.workshops ||= {};
    return (state.workshops[state.day] ||= { ...settings[index()].init, step: 0 });
  };
  function reset() {
    if (state.workshops) delete state.workshops[state.day];
  }
  function next() {
    const t = settings[index()].steps[get().step];
    return t ? btn('taskStep', t[2]) : btn('tab', '查看原理', 'book', 'primary', 'data-value="1"');
  }
  function act(field, value) {
    const s = get();
    const setup = settings[index()];
    const t = setup.steps[s.step];
    if (!field) {
      if (!t) return;
      [field, value] = t;
    }
    if (!Object.hasOwn(setup.init, field)) return;
    const keepNumbers = field === 'causal' && $('.block-numbers')?.open;
    s[field] = value;
    if (t && field === t[0] && value === t[1]) {
      Object.assign(s, t[4]);
      s.step++;
      if (s.step === setup.steps.length) tried();
    }
    save();
    $('#content').innerHTML = render();
    if (keepNumbers) $('.block-numbers').open = true;
    footer();
    $(`[data-field="${field}"][data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  function controls(field, label, choices, current) {
    return `<div class="wk-control" role="group" aria-label="${label}"><b>${label}</b><div class="segments">
      ${choices.map((name, i) => `<button data-act="workshop" data-field="${field}" data-value="${i}" aria-pressed="${i === current}">${name}</button>`).join('')}
      </div></div>`;
  }
  function strip(label, row, scale, digits = 2, emphasis = false) {
    return `<div class="wk-strip ${emphasis ? 'wk-emphasis' : ''}">
      <b>${label}</b><div class="wk-cells" style="--width:${row.length}">
      ${row.map((v, i) => `<div class="wk-cell ${v < 0 ? 'minus' : v === 0 ? 'zero' : ''}" aria-label="分量 ${i + 1}，${fmt(v, digits)}">
        <span>${fmt(v, digits)}</span><i><b style="width:${Math.min(50, Math.abs(v) * 50 / scale)}%"></b></i></div>`).join('')}
      </div></div>`;
  }
  const stats = (rows) => `<div class="wk-stats">${rows.map(([label, v]) =>
    `<div><span>${label}</span><strong>${v}</strong></div>`).join('')}</div>`;
  function residual(s) {
    const r = m.residual(s.skip, s.gain);
    const entry = s.skip ? '2 + (' + fmt(r.delta[0], 1) + ')' : fmt(r.delta[0], 1);
    return `<div class="wk-controls">${controls('skip', '输入直连', ['断开', '保留'], s.skip)}
      ${controls('gain', '子层系数 α', ['0', '1', '2'], s.gain)}</div>
      <div class="wk-plate">
        ${strip('输入 x', r.x, 2, 1)}
        ${strip('改动 αF(x)', r.delta, 2, 1)}
        ${strip('输出 y', r.out, 2, 1, true)}
      </div>
      ${stats([['第一项怎么算', entry + ' = ' + fmt(r.out[0], 1)], ['每项输入的梯度', fmt(r.grad, 1)]])}
      <p class="wk-note">本例 F(x) = −0.5x，损失取输出各项之和。蓝条表示正值，橙条表示负值。</p>`;
  }
  const inputs = [[1, 2, 3, 4], [11, 12, 13, 14], [3, 3, 3, 3], [3, 6, 9, 12]];
  function normalization(s) {
    const x = inputs[s.sample];
    const r = m.normalize(x);
    return `<div class="wk-controls">${controls('sample', '输入', ['原值', '加 10', '全为 3', '乘 3'], s.sample)}</div>
      <div class="wk-plate">${strip('输入 x', x, 14, 1)}
      ${strip('减去均值', x.map((a) => a - r.mean), 4.5, 1)}
      ${strip('归一化', r.out, 1.5, 3, true)}</div>
      ${stats([['均值 μ', fmt(r.mean)], ['方差 v', fmt(r.variance)], ['分母', fmt(r.scale, 5)]])}
      <p class="wk-note">每行的刻度独立。分母 = √(方差 + 0.00001)，这里省略可训练的缩放与偏移。</p>`;
  }
  function feedforward(s) {
    const x = [2, -1, 1, -2].map((v) => s.reverse ? -v : v);
    const r = m.feed(x, s.active);
    return `<div class="wk-controls">${controls('reverse', '输入', ['原值', '取反'], s.reverse)}
      ${controls('active', 'ReLU', ['关闭', '开启'], s.active)}</div>
      <div class="wk-plate">${strip('输入', x, 2, 1)}
        ${strip('展开', r.hidden, 2, 0)}
        ${strip(s.active ? '激活后' : '直接通过', r.gated, 2, 0)}
        ${strip('输出', r.out, 2, 1, true)}</div>
      ${stats([['非零分量', r.gated.filter(Boolean).length + ' / 8'], ['第二项的计算', r.gated[1] + ' + 0.5 × (' + r.gated[5] + ') = ' + r.out[1]]])}
      <p class="wk-note">展开时把 x 和 −x 拼起来。压回时，用前四项加上后四项的一半。</p>`;
  }
  // The two examples have the same prefix. Show what reaches “吃” before
  // showing its four hidden features or reporting a maximum over the prefix.
  function maskDemo(s, { a, b, delta, maxRow }) {
    const left = a.out[2], right = b.out[2];
    const diffs = left.map((x, i) => Math.abs(x - right[i]));
    const changed = diffs.filter((v) => v >= 1e-9).length;
    const same = changed === 0;
    const changeText = changed === left.length ? ' 4 个数全都变了' : ' 4 个数中有 ' + changed + ' 个变了';
    const lock = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" aria-label="答案已遮住" role="img">
      <rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>`;
    const sentence = (last) => `<div class="mask-example">
      <span>小猫吃<b>${last}</b></span>
      <div class="mask-tokens"><span>小</span><span>猫</span><strong>吃</strong>
        <i aria-hidden="true"></i><span class="mask-end">${s.causal ? lock : last}</span>
      </div></div>`;
    const row = (label, values) => `<tr><th scope="row">${label}</th>${values.map((x) =>
      `<td>${fmt(x, 3)}</td>`).join('')}</tr>`;
    const detail = delta < 1e-9
      ? '这 12 个数都没变。'
      : `最大的变化是 ${fmt(delta, 5)}，出现在“${'小猫吃'[maxRow]}”的位置。`;
    return `<section class="mask-demo ${s.causal ? 'covered' : 'revealed'}" aria-label="比较换字前后模型能读到的内容">
      <div class="mask-pair">
        <div class="mask-labels"><span>训练句子</span><span>读到“吃”时能看到的字</span></div>
        ${sentence('鱼')}${sentence('草')}
      </div>
      <div class="mask-verdict" role="status">
        <strong>${icon(same ? 'check' : 'info')}${same ? '换了答案，“吃”的结果没变' : '“吃”的结果变了'}</strong>
        <p>${same
          ? '两次都只能读到“小猫吃”。最后一个字被挡住了，所以“吃”的 4 个数完全相同。'
          : '模型提前读到了“鱼”或“草”。只改了最后一个字，“吃”的' + changeText + '。这就是答案泄漏。'}</p>
      </div></section>
      <details class="block-numbers">
        <summary>查看“吃”的 4 个数${icon('down')}</summary>
        <p>每一行都是模型给“吃”算出的 4 个特征值。上下对齐看同一列，就知道这个数有没有变。数字为负也很正常。</p>
        <table aria-label="两句话中吃的四个特征值">
          <thead><tr><th scope="col">句尾</th>${[1,2,3,4].map((n) => `<th scope="col">数 ${n}</th>`).join('')}</tr></thead>
          <tbody>${row('鱼', left)}${row('草', right)}${row('相差', diffs)}</tbody>
        </table>
        <p>看第一列，用大数减小数。${fmt(Math.max(left[0], right[0]), 3)} − ${fmt(Math.min(left[0], right[0]), 3)} = ${fmt(diffs[0], 3)}。表中数字保留三位小数。</p>
        <p><b>再检查整个前文。</b>“小”“猫”“吃”每个字都有 4 个数，一共比较 12 个。${detail}最后一个字本身换了，它的结果可以变。</p>
        <p>以“小猫吃鱼”为例，注意力头 A 从“吃”分给“鱼”的权重是 ${pct(a.weights[2][0][3])}。它表示“鱼”在这次加权求和中占的比重，不能当成猜中“鱼”的概率。</p>
      </details>`;
  }
  function block(s) {
    const comparison = m.compare(m.init(), s.causal);
    const view = controls('view', '看哪一步', ['注意力', '前馈层', '查遮罩'], s.view);
    if (s.view === 2) {
      return `<div class="wk-controls block-controls">${view}${controls('causal', '因果遮罩', ['关闭', '开启'], s.causal)}</div>` +
        maskDemo(s, comparison);
    }
    const { a } = comparison;
    const [x, change, y] = s.view ? [a.h, a.ff, a.out] : [a.x, a.attn, a.h];
    const scale = Math.max(...[x, change, y].flatMap((r) => r[2].map(Math.abs)));
    const labels = s.view ? ['上一步的结果', '前馈层的改动', '这一层的结果'] : ['原来的数', '注意力的改动', '中间结果'];
    return `<div class="wk-controls block-controls">${view}</div>
      <div class="block-sum" aria-label="吃的第一个特征值的计算">
        ${[x, change, y].map((matrix, i) => `${i ? `<b>${i === 1 ? '+' : '≈'}</b>` : ''}
          <div><span>${labels[i]}</span><strong>${fmt(matrix[2][0], 3)}</strong></div>`).join('')}
      </div>
      <p class="wk-note">${s.view
        ? '前馈层接着加工“吃”的 4 个数。上一步的中间结果原样保留，再加上这次的改动。'
        : '模型用 4 个数表示“吃”。这里只看第一个数。注意力读了前文，算出一个改动量，加回原值就是残差连接。'}</p>
      <details class="block-numbers">
        <summary>查看全部 4 个数${icon('down')}</summary>
        <p>每列各算一次加法。上面两行相加得到第三行，显示值保留三位小数。当前因果遮罩${s.causal ? '开启' : '关闭'}。</p>
        <div class="wk-plate">
          ${strip(labels[0], x[2], scale, 3)}
          ${strip(labels[1], change[2], scale, 3)}
          ${strip(labels[2], y[2], scale, 3, true)}
        </div>
      </details>`;
  }

  // Deterministically replay a checkpoint on demand. Holding the prompt switch
  // separate keeps inference from running another optimizer step.
  const cache = new Map();
  function checkpoint(steps) {
    if (!cache.has(steps)) cache.set(steps, m.train(steps, 0.2));
    return cache.get(steps);
  }
  function training(s) {
    const steps = marks[s.run];
    const { w, history } = checkpoint(steps);
    const prompt = m.samples[s.animal].slice(0, 3);
    const p = m.forward(w, prompt).probs[2];
    const best = p.indexOf(Math.max(...p));
    const point = (loss, i) => `${(i * 3 + 8).toFixed(2)},${(140 - 64 * loss).toFixed(2)}`;
    const points = history.map(({ loss }, i) => point(loss, i)).join(' ');
    const [cx, cy] = point(history[steps].loss, steps).split(',');
    return `<div class="wk-controls">${controls('run', '训练步数', marks, s.run)}
      ${controls('animal', '推理提示', ['小猫吃', '小兔吃'], s.animal)}</div>
      <div class="wk-fit">
        <div class="wk-chart"><div class="wk-key">训练损失 <strong>${fmt(history[steps].loss, 4)}</strong></div>
        <svg viewBox="-18 0 394 152" role="img" aria-label="训练损失，从 ${fmt(history[0].loss, 4)} 到 ${fmt(history[steps].loss, 4)}">
        ${[0,1,2].map((n) => `<text x="-16" y="${146-64*n}" fill="var(--sub)" font-size="16">${n}</text><path d="M8 ${140-64*n}h360" stroke="var(--line)" stroke-dasharray="4 4"/>`).join('')}
        <polygon fill="var(--wash)" points="8,140 ${points} ${cx},140"/>
        <polyline fill="none" stroke="var(--accent)" stroke-linejoin="round" stroke-width="3" points="${points}"/>
        <circle cx="${cx}" cy="${cy}" r="5.5" fill="var(--accent)"/></svg>
        <div class="wk-axis"><span>0 步</span><span>60</span><span>120 步</span></div></div>
        <div class="wk-read"><div class="wk-key">下一个字 <strong>${prompt}<em>${m.vocab[best]}</em></strong></div>
        ${p.map((prob, j) => `<div class="wk-prob ${best === j ? 'best' : ''}">${m.vocab[j]}<i><i style="width:${100 * prob}%"></i></i><span>${prob < 0.0005 ? '&lt;0.1%' : pct(prob)}</span></div>`).join('')}</div>
      </div>
      <p class="wk-note">小猫吃鱼 · 小兔吃草　|　192 个参数，学习率 0.2。各步从相同初值计算，换提示只做推理。</p>`;
  }
  function render() {
    const s = get();
    const setup = settings[index()];
    const t = setup.steps[s.step];
    const bar = setup.steps.map((_, i) => `<i class="${i < s.step ? 'done' : t && i === s.step ? 'now' : ''}"></i>`).join('');
    const display = [residual, normalization, feedforward, block, training][index()];
    const maskView = display === block && s.view === 2;
    const title = maskView ? '模型能偷看答案吗？' : setup.title;
    const description = maskView
      ? '训练时，整句话一起送进模型。读到“吃”时要猜下一个字，因果遮罩负责挡住后面的答案。'
      : t ? t[3] : setup.done;
    const tip = maskView && !t
      ? (s.causal ? '试试<strong>关闭遮罩</strong>。猜一猜，两把锁会变成什么字？' : '试试<strong>开启遮罩</strong>，让模型只能根据前文猜下一个字。')
      : t ? `下一步　<strong>${t[2]}</strong>。${s.step ? '可以切换选项，回看刚才的变化。' : '先做预测，再点选项验证。'}`
        : '本课实验已完成。接着读原理、运行代码，或直接开始随堂测验。';
    return head(title, description, t ? `步骤 ${s.step + 1} / ${setup.steps.length}` : '实验完成') +
      `<div class="wk-lab"><div class="wk-progress" aria-hidden="true">${bar}</div>${display(s)}</div>` +
      explain(tip);
  }
  function summary() {
    const lines = [];
    if (state.tried[9]) lines.push('第 10 课 · 子层系数为 0 时，保留直连的梯度为 1，断开后为 0。');
    if (state.tried[10]) lines.push('第 11 课 · 原始输入与整体加 10 的输出均为 [' + m.normalize(inputs[0]).out.map((v) => fmt(v, 3)).join(', ') + ']。');
    if (state.tried[11]) lines.push('第 12 课 · 输入 [2, −1, 1, −2] 通过 ReLU 前馈层后输出 [' + m.feed([2,-1,1,-2], true).out.join(', ') + ']。');
    if (state.tried[12]) lines.push('第 13 课 · 前三行最大差，开遮罩为 0，关遮罩为 ' + fmt(m.compare(m.init(), false).delta, 5) + '。');
    if (state.tried[13]) {
      const { history } = checkpoint(120);
      lines.push('第 14 课 · 192 参数 GPT，学习率 0.2，以下为训练集结果。');
      for (const i of marks) {
        const { loss, probs } = history[i];
        lines.push(`第 ${i} 步 · 损失 ${fmt(loss, 4)}，小猫吃“鱼” ${pct(probs[0][4])}，小兔吃“草” ${pct(probs[1][5])}。`);
      }
    }
    return lines.length ? '\n\n### 第二周实验对照\n\n- ' + lines.join('\n- ') : '';
  }
  function report() {
    if (!state.tried[13]) return '';
    const { history } = checkpoint(120);
    return `<div class="wk-report"><b>迷你 GPT · 训练集</b><span>第 0 步损失 ${fmt(history[0].loss, 4)}</span><span>第 120 步损失 ${fmt(history[120].loss, 4)}</span></div>`;
  }
  return { next, act, reset, render, summary, report };
})();
