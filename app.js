'use strict';
const $ = (q) => document.querySelector(q);
course.push(attentionLesson, multiHeadLesson, ...weekTwo, ...weekThree, ...weekFour, ...Advanced.lessons);
const weekName = n => ['第一周', '第二周', '第三周', '第四周', '第五周', '第六周', '第七周', '第八周'][Math.floor(n / 7)];
const glyph = {
  focus: 'M9 3H4v5M15 3h5v5M4 16v5h5m6 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  split: 'M4 5h16M4 19h16M7 8v8M17 8v8M4 12h6M14 12h6',
  layers: 'm12 3 10 5-10 5L2 8z M2 12l10 5 10-5M2 16l10 5 10-5',
  book: 'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  note: 'M5 4a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM3 7h4m-4 5h4m-4 5h4M10 8h6m-6 4h4',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  moon: 'M20.6 14.5A9 9 0 0 1 9.5 3.4a9 9 0 1 0 11.1 11.1z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19m0-14-1.5 1.5M6.5 17.5 5 19',
  chart: 'M3 3v18h18 M6 7c5 0 3 9 14 10M6 16l5-6 4 1 5-6',
  slope: 'M3 4v16h18M6 6q6 22 15 0M9 7l3 7M8 13l4 1 1-4',
  rerun: 'M3 12a9 9 0 0 1 15-6l3 3M21 3v6h-6M21 12a9 9 0 0 1-15 6l-3-3M3 21v-6h6',
  reset: 'M3 12a9 9 0 1 0 2.5-6.2L3 9M3 3v6h6',
  spark: 'M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6m-3-3h6M4 3v4M2 5h4',
  cup: 'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5M7 21h10',
  menu: 'M3 6h18M3 12h18M3 18h18',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  lab: 'M8 3h8M10 3v7L3.5 19q-1 2 2 2h13q3 0 2-2L14 10V3M7 14h10',
  bulb: 'M9 18c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9zM10 21h4',
  quiz: 'M9 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4M9 3h6v4H9zM8 14l3 3 5-6',
  check: 'm4.5 12 5 5 10-10',
  circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  close: 'M6 6l12 12M6 18 18 6',
  play: 'M6 4.9c0-1 1-1.6 2-.9l12 7.1q1.5.9 0 1.8L8 20c-1 .7-2 .1-2-.9z',
  down: 'M5 8l7 7 7-7',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  save: 'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',
  blocks: 'm12 3 9 5v9l-9 5-9-5V8l9-5zM3 8l9 5 9-5m-9 5v9',
  pen: 'M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.1',
  git: 'M9 21v-3c0-1 .4-1.8 1-2.2C6 15.5 4 14 4 9.9c0-1 .4-2.5 1.5-3.5C5 5.1 5 3.7 5.6 2.6c2 0 3.3.8 4.1 1.4a10 10 0 0 1 4.7 0c1.3-1 2.8-1.4 4.1-1.4.5 1 .6 2.5 0 3.8 1 1 1.5 2.2 1.5 3.5 0 4-2.2 5.6-6 6 .6.5 1 1.2 1 2.3V21M9 19c-5 1.6-4-3-7-3',
};
function icon(name) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const esc = (t) =>
  String(t).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const repo = 'https://github.com/younfor/tokenlab';
const key = 'tokenlab.week1.v1',
  state = {
    day: 0,
    tab: 0,
    notes: {},
    done: [],
    dark: false,
    trained: 0,
    lr: 1,
    tried: {},
    scores: {},
    step: {},
    intro: '我想学训练',
  };
let canStore = true,
  flashID,
  timer,
  anim,
  qa = null,
  stage,
  lastFocus;
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}'));
} catch {
  canStore = false;
}
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    canStore = false;
  }
};
const two = (n) => String(n).padStart(2, '0'),
  pct = (p) => (p * 100).toFixed(1) + '%';
function toast(t) {
  const el = $('#status');
  el.textContent = t;
  el.classList.add('show');
  clearTimeout(flashID);
  flashID = setTimeout(() => el.classList.remove('show'), 2300);
}
function btn(act, label, ic = '', cls = 'primary', attrs = '') {
  return `<button type="button" class="btn ${cls}" data-act="${act}" ${attrs}>${ic ? icon(ic) : ''}${label}</button>`;
}
function theme() {
  document.documentElement.dataset.theme = state.dark ? 'dark' : 'light';
  $('#theme').innerHTML = icon(state.dark ? 'sun' : 'moon');
  $('#theme').setAttribute('aria-label', state.dark ? '切换浅色模式' : '切换深色模式');
}
const narrowScreen = window.matchMedia('(max-width: 860px)');
const weekLabels = ['训练基础', '自注意力', '预训练', '模型评测', '监督微调', ...Advanced.weeks.slice(1)];
function weekList(week, open, inMap = false) {
  const start = week * 7;
  const lessons = course.slice(start, start + 7);
  const count = lessons.filter((_, i) => state.done.includes(start + i)).length;
  const links = lessons.map((lesson, i) => {
    const d = start + i;
    const current = d === state.day;
    const passed = state.done.includes(d);
    const body = `<small>${two(d + 1)}</small><span>${lesson.name}</span>${passed ? icon('check') : ''}`;
    const attrs = `class="lesson${current ? ' on' : ''}" ${current ? 'aria-current="page"' : ''}
      aria-label="第 ${d + 1} 课 ${lesson.name}${passed ? '，已完成' : ''}"`;
    return inMap
      ? `<button ${attrs} data-act="returnDay" data-value="${d}">${body}</button>`
      : `<a href="#day${d + 1}" ${attrs}>${body}</a>`;
  }).join('');
  return `<details class="course-week" name="${inMap ? 'map' : 'rail'}-weeks" data-week="${week}" ${open ? 'open' : ''}>
    <summary>${inMap ? `<b>${two(week + 1)}</b>` : `第 ${week + 1} 周 · `}${weekLabels[week]}<small>${count}/${lessons.length}</small>${icon('down')}</summary>
    <div class="week-links">${links}</div></details>`;
}
function sidebar() {
  const done = state.done.length;
  const rail = $('#rail');
  // Preserve a manually folded week while working within a lesson.
  const active = rail.dataset.day === String(state.day)
    ? Number(rail.querySelector('details[open]')?.dataset.week)
    : Math.floor(state.day / 7);
  rail.dataset.day = state.day;
  rail.innerHTML = `<div class="railhead">
    <div class="progress"><span>课程进度</span><span><b>${done}</b> / ${course.length} 课</span></div>
    <div class="track"><div style="width:${(100 * done) / course.length}%"></div></div></div>
    <nav aria-label="切换课次">${weekLabels.map((_, i) => weekList(i, active === i)).join('')}</nav>
    <div class="rail-end"><a href="${repo}" target="_blank" rel="noopener">${icon('git')} GitHub 课堂源码</a></div>`;
  syncMenu();
}
const tabs = [
  ['lab', '互动实验'],
  ['book', '原理讲解'],
  ['code', 'PyTorch 代码'],
  ['quiz', '随堂测验'],
];
function hero() {
  const l = course[state.day];
  document.title = l.title + ' · TokenLab';
  $('#hero').innerHTML =
    `<div class="hero-copy"><div class="hero-meta"><span class="day">DAY ${two(state.day + 1)}</span><i></i>${icon('clock')}约 ${l.time} 分钟</div><h1>${l.title}</h1><p>${l.brief}</p></div>`;
}
function drawTop() {
  theme();
  sidebar();
  hero();
  document.body.classList.toggle('attention-week', state.day >= 7);
  document.body.classList.toggle('routing-week', state.day >= 21);
  $('.crumb b').textContent = weekName(state.day);
  const focusItem = $('.lesson.on');
  if (focusItem?.offsetHeight) {
    const rail = $('#rail');
    const bottom = focusItem.offsetTop + focusItem.offsetHeight;
    if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight + 12;
    if (focusItem.offsetTop < rail.scrollTop) rail.scrollTop = Math.max(0, focusItem.offsetTop - 42);
  }
  $('#tabs').innerHTML = tabs
    .map(
      ([ic, label], i) =>
        `<button data-act="tab" data-value="${i}" class="${i === state.tab ? 'active' : ''}" ${i === state.tab ? 'aria-current="step"' : ''}>${icon(ic)}${i===2 && state.day>=28?"实操代码":label}${i === 3 && state.done.includes(state.day) ? icon('check') : ''}</button>`,
    )
    .join('');
}
function halt() {
  clearInterval(timer);
  cancelAnimationFrame(anim);
  timer = null;
  anim = null;
}
function changeDay(day, tab = 0, move = true) {
  halt();
  qa = null;
  closeMenu();
  state.day = day;
  state.tab = tab;
  save();
  render();
  if (move) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('#main').focus({ preventScroll: true });
  }
}
function go(day) {
  if (location.hash === '#day' + (day + 1)) changeDay(day);
  else location.hash = 'day' + (day + 1);
}
function openTab(k) {
  halt();
  state.tab = k;
  save();
  render();
  if ($('#tabs').getBoundingClientRect().top < 60) $('#tabs').scrollIntoView({ block: 'start' });
}
function head(title, desc, tag = '', act = 'reset') {
  return `<div class="panelhead"><div><div class="titlerow">${tag ? `<span class="tag">${tag}</span>` : ''}<h2>${title}</h2></div>${desc ? `<p>${desc}</p>` : ''}</div>${act ? btn(act, '重置', 'reset', 'text') : ''}</div>`;
}
function explain(t) {
  return `<div class="tip">${icon('bulb')}<div>${t}</div></div>`;
}
function render() {
  drawTop();
  $('#content').innerHTML = [experiment, principles, codePage, quizPage][state.tab]();
  footer();
}
function footer() {
  const d = state.day,
    k = state.tab;
  let right = '';
  if (k === 3 && (!state.tried[d] || state.done.includes(d))) {
    $('#lessonFoot').innerHTML = '';
    return;
  }
  if (k === 0) {
    if (d >= 28) right = Field.next();
    else if (d >= 21) right = RouteLab.next();
    else if (d >= 14) right = Pretrain.next();
    else if (d >= 9) right = Workshop.next();
    else if (d === 8) {
      const [action, value, label] = nextHeadAction(currentHeads());
      right = btn(action, label, '', 'primary', 'data-value="' + value + '"');
    } else if (d === 7) right = btn('nextAttention', attentionPrompt());
    else if (d === 0 && stage === 2 && !state.tried[0])
      right = btn(
        'pair',
        '查看下一组',
        '',
        'primary',
        'data-value="' + [0, 1, 2, 3].find((n) => !(state.step.pairs || [0]).includes(n)) + '"',
      );
    else if (d === 0 && stage < 2)
      right = btn('nextStage', ['下一步 · 认识词表', '下一步 · 构造样本'][stage]);
    else right = btn('tab', '查看原理', 'book', 'primary', 'data-value="1"');
  } else if (k === 1) right = btn('tab', '查看代码', 'code', 'primary', 'data-value="2"');
  else if (k === 2) right = btn('tab', '开始测验', 'quiz', 'primary', 'data-value="3"');
  else right = btn('tab', '回到实验', 'lab', 'soft', 'data-value="0"');
  let left =
    k === 0
      ? d === 0
        ? stage > 0
          ? btn('prevStage', '上一步', '', 'plain')
          : ''
        : btn('prevDay', '上一课', '', 'plain')
      : btn('tab', '上一步', '', 'plain', 'data-value="' + (k - 1) + '"');
  if (d === 7 && k === 0 && currentLab().stage > 0) left = btn('prevAttention', '上一步', '', 'plain');
  if (d === 8 && k === 0 && currentHeads().stage > 0)
    left = btn('headStep', '上一步', '', 'plain', 'data-value="' + (currentHeads().stage - 1) + '"');
  $('#lessonFoot').innerHTML =
    `<div>${left}</div><div class="footnav">${k === 0 && d === 0 ? `<span class="dots" aria-label="第 ${stage + 1} 步，共 3 步">${[0, 1, 2].map((i) => `<i class="${stage === i ? 'active' : ''}"></i>`).join('')}</span>` : ''}${right}</div>`;
}
function principles() {
  const l = course[state.day];
  return (
    head('今天的关键原理', l.core, '', '') +
    l.guide
      .map(
        ([title, body, math], i) =>
          `<section class="explain"><h3><span>${i + 1}</span>${title}</h3><p>${body}</p><pre>${math}</pre></section>`,
      )
      .join('') + (state.day>=28 ? Field.ref() : '')
  );
}
function py() {
  if (state.day >= 28) return FieldBooks.source(state.day + 1);
  if (state.day >= 21) return RouteBook.source(state.day + 1);
  if (state.day >= 14) return Notebook.source(state.day + 1);
  return course[state.day].code.replace(
    'lr=1.0',
    'lr=' + Number(state.day === 4 ? state.lr : (state.lastLR ?? 1)).toFixed(1),
  );
}
function highlight(text) {
  return text
    .split('\n')
    .map(
      (line, n) =>
        `<div><span class="ln">${n + 1}</span>${esc(line).replace(/(&quot;.*?&quot;|\b(?:from|import|as|for|in|if|def|return|break|with|True|None)\b|\b\d+(?:\.\d+)?\b|\b(?:print|range|len|list|float)\b)/g, (m) => `<span class="${m.startsWith('&') ? 'str' : /^\d/.test(m) ? 'num' : /print|range|len|list|float/.test(m) ? 'fn' : 'kw'}">${m}</span>`)}</div>`,
    )
    .join('');
}
function codePage() {
  if (state.day >= 28) return Field.codePage();
  if (state.day >= 21) return RouteLab.codePage();
  if (state.day >= 14) return Pretrain.codePage();
  const l = course[state.day];
  return (
    head('用 PyTorch 复现', l.codeInfo, '', '') +
    `<div class="codebar"><span>day_${two(state.day + 1)}.py</span><div>${btn('downloadCode', '下载', 'save', 'text')}${btn('copy', '复制', 'copy', 'text')}</div></div><pre class="python" tabindex="0"><code>${highlight(py())}</code></pre>` +
    explain('<strong>动手练习</strong>　' + l.challenge) +
    `<details><summary>怎么在 Mac 上运行？</summary><p>建议在空目录里使用独立 Python 环境。下载上面的代码，在同一目录打开终端。已经安装 PyTorch 时只需最后一行。脚本使用 CPU，无需云端 GPU。</p><pre>python3 -m venv .venv\nsource .venv/bin/activate\npython3 -m pip install torch\npython3 day_${two(state.day + 1)}.py</pre><p>也可在 Colab 新建一个 CPU 笔记本，把代码粘贴到一个代码单元中运行。</p></details>`
  );
}
const lab = Bigram;
const chars = lab.chars;
let frameSet = lab.history(state.lr),
  pred = 0,
  chosen = 1,
  score = 1.5,
  correct = 20,
  gRate = 1,
  z = chars.map(() => 0),
  gradSteps = 0,
  before = null,
  temp = 1,
  word = [0],
  seq = [],
  draftText,
  showID = false;
const tasks = [
  '运行分词，并完成三步练习',
  '调节一次候选字分数',
  '改变一次正确答案概率',
  '执行一次梯度更新',
  '完成一次 100 步训练',
  '用训练好的模型生成至少一个字',
  '按顺序完成一次训练循环',
  '切换小动物、调节查询强度，然后关闭再打开因果遮罩。',
  '换一次动作，比较两个候选的分数，再分别关闭 A 头和 B 头，最后恢复两个头。',
  '断开直连，子层系数调到 0，再恢复直连。',
  '把所有数加 10，换成相同的数，再还原输入。',
  '打开 ReLU，输入取反，再关闭 ReLU。',
  '接上前馈层，替换句尾做对照，再关闭和恢复遮罩。',
  '对比第 1、30、120 步，再固定权重切换到“小兔吃”。',
  ...weekThree.map(lesson => '按顺序完成实验，最后点击“' + lesson.steps.at(-1) + '”。'),
  ...weekFour.map((lesson,i) => i===3 ? '为三条消息依次选择处理方式。' : '按顺序完成实验，最后点击“' + lesson.steps.at(-1) + '”。'),
  ...Advanced.lessons.map(()=>'先选择答案，再换一个条件对照，最后点「看结论」。'),
];
function tried() {
  state.tried[state.day] = true;
  save();
}
function experiment() {
  if (state.day >= 28) return Field.view();
  if (state.day >= 21) return RouteLab.view();
  if (state.day >= 14) return Pretrain.render();
  if (state.day >= 9) return Workshop.render();
  return [tokensUI, predictUI, lossUI, updateUI, trainingUI, generationUI, orderUI, attentionUI, multiHeadUI][state.day]();
}
function chartBars(probs, target) {
  return `<div class="bars">${probs.map((p, i) => `<div class="barline ${target === i ? 'target' : ''}"><b>${chars[i]}</b><span><i style="width:${p * 100}%"></i></span><output>${pct(p)}</output></div>`).join('')}</div>`;
}
function tag(id) {
  return `<span class="color c${id % 6}">${id}</span>`;
}
function tokensUI() {
  stage = state.step[0] || 0;
  if (stage > 0 && state.step.matched) showID = true;
  const { tokens, ids, vocab } = lab.tokenize(state.intro);
  if (stage === 0) {
    return (
      head('拆分一句话', '输入一句话，点击「运行分词」，看看每个字对应的编号。', '步骤 1 / 3') +
      `<form id="tokenform"><div class="write"><input type="text" id="phrase" autocapitalize="off" autocomplete="off" aria-label="要分词的文本" value="${esc(draftText ?? state.intro)}" placeholder="试试输入一句话" maxlength="96"><span id="counter">${[...(draftText ?? state.intro)].length} / 24</span></div><button class="btn primary" type="submit">${icon('play')}运行分词</button></form>
  <div class="stage" id="tokenviz">${tileGrid(tokens, ids)}</div>
  <div class="tokenmeta"><span>共 <b>${tokens.length}</b> 个 Token</span><i></i><span>词表大小 <b>${vocab.length}</b></span><span id="rundone">${state.step.ran ? icon('check') + ' 已运行' : '字符级分词'}</span></div>` +
      explain(
        '这里用最简单的分词规则，<strong>一个字就是一个 Token</strong>。试试输入“我想我”，看看两个“我”的编号。',
      )
    );
  }
  if (stage === 1) {
    return (
      head('找到重复的编号', '对比两次出现的“我”。它们在句子中的位置不同，编号会一样吗？', '步骤 2 / 3') +
      `<div class="stage">${tileGrid([...'我想我'], [0, 1, 0], !showID)}</div><div class="actionrow">${btn('guessSame', '相同', '', 'soft')}${btn('guessDiff', '不同', '', 'plain')}<span id="guess" role="status">${showID ? '答对了！同一个字复用同一个编号。' : ''}</span></div>` +
      explain('这个实验会按出现顺序，把每个新字加进词表。同一个词表里，ID 只代表字的身份。')
    );
  }
  return (
    head(
      '把目标向后移一位',
      `点击每一列，观察输入和目标如何配对。已查看 ${(state.step.pairs || [0]).length} / 4 组。`,
      '步骤 3 / 3',
    ) +
    `<div class="stage pairs" id="pairs">${[0, 1, 2, 3].map((i) => `<button data-act="pair" data-value="${i}" class="pair ${(state.step.pairs || []).includes(i) ? 'seen' : ''} ${pred === i ? 'on' : ''}"><span>${chars[i]}</span>${icon('down')}<span>${chars[i + 1]}</span></button>`).join('')}</div><div class="centerpair">输入 <b>${chars[pred]}</b>，预测目标是 <b>${chars[pred + 1]}</b>。${pred === 3 ? '“练”的后面没有字了。' : ''}</div>` +
    explain(
      '输入是“我想学训”，答案是“想学训练”。长度为 5 的序列，刚好能做成 <strong>4 对相邻样本</strong>。从下一课开始，固定使用这个五字词表。',
    )
  );
}
function tileGrid(tokens, ids, hide = false) {
  return `<div class="tilegrid ${tokens.length > 6 ? 'dense' : ''}">${tokens.map((v, i) => `<div class="tile c${ids[i] % 6}" style="--i:${i}"><div class="char">${esc(v === ' ' ? '␣' : v)}</div><span class="wire"></span><span class="id">ID <b>${hide && i === 2 ? '?' : ids[i]}</b></span></div>`).join('')}</div>`;
}
function tokenize() {
  const value = $('#phrase').value.trim();
  if (!value || [...value].length > 24) {
    toast('请输入 1 到 24 个字符');
    $('#phrase').focus();
    return false;
  }
  state.intro = value;
  draftText = undefined;
  state.step.ran = true;
  save();
  render();
  $('#tokenviz').classList.add('animate');
  return true;
}
function slider(id, title, val, min, max, step, label) {
  return `<div class="slider"><label for="${id}">${title}<output id="${id}Val">${label}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
}
function segments(action, names, active) {
  return `<div class="segments">${names.map((v, i) => `<button data-act="${action}" data-value="${i}" aria-pressed="${i === active}">${v}</button>`).join('')}</div>`;
}
function predictUI() {
  return (
    head('给候选字打分', '模型刚读到“我”。选一个候选字，拖动它的分数，比较五个字的概率。') +
    `<div class="labgrid"><div><h3>候选字</h3>${segments('pick', chars, chosen)}${slider('score', '“' + chars[chosen] + '” 的分数', score, -3, 4, 0.1, score.toFixed(1))}<div id="predrow" class="mono"></div></div><div id="predChart">${predOutput()}</div></div>` +
    explain(
      '每个字都对应一列。<strong>Softmax</strong> 会把 5 个分数换成一组和为 1 的概率。分数最高的字最可能被抽到。',
    )
  );
}
const modified = () => [0, 1.5, 0.5, -0.5, 0.2].map((v, i) => (i === chosen ? score : v));
function predOutput() {
  const row = modified();
  return (
    chartBars(lab.softmax(row), chosen) +
    `<div class="mono">分数　[${row.map((a) => a.toFixed(1)).join(', ')}]</div>`
  );
}
function lossUI() {
  return (
    head('答得越准，损失越小', '看到“我”，答案是“想”。拖动概率，试着把损失降到 0.3 以下。') +
    `<div class="labgrid"><div>${slider('correct', '“想” 的概率', correct, 1, 99, 1, correct + '%')}<div class="metric"><small>交叉熵损失</small><b id="lossVal">${(-Math.log(correct / 100)).toFixed(3)}</b><span id="lossEq">−ln(${(correct / 100).toFixed(2)})</span></div></div><div id="curve">${lossCurve()}</div></div>` +
    explain(
      '把概率拖到 1% 再试一次。<strong>越是自信地答错，损失就越大。</strong>曲线上的每一点都由公式实时计算。',
    )
  );
}
function lossCurve() {
  const pos = (p) => [35 + p * 3.3, 158 + Math.log(p / 100) * 30];
  const [x, y] = pos(correct);
  return `<svg class="plot" viewBox="0 0 390 190" aria-label="负对数函数"><path class="axis" d="M35 10v148h332"/><path class="line" d="M${Array.from({ length: 100 }, (_, i) => pos(i + 1).join(',')).join(' L')}"/><circle cx="${x}" cy="${y}" r="5" fill="var(--accent)"/><text x="30" y="180">0</text><text x="180" y="180">50%</text><text x="333" y="180">100%</text><text x="7" y="40">4</text><text x="7" y="102">2</text></svg>`;
}
function updateUI() {
  const p = lab.softmax(z),
    g = lab.gradient(z, 1);
  return (
    head('只更新一行参数', '用“我”预测“想”。设置学习率，执行一次更新，观察正确答案的概率。') +
    `<div class="labgrid"><div>${slider('rate', '学习率', gRate, 0.1, 2, 0.1, gRate.toFixed(1))}<p class="mono">“想” 的当前梯度　${g[1].toFixed(3)}</p><div class="actionrow">${btn('gradient', '更新一次', 'play')}<span>第 ${gradSteps} 步</span></div></div><div>${chartBars(p, 1)}</div></div>` +
    explain(
      before === null
        ? '起始时每个候选的概率相同。目标字的梯度是负的，<strong>减去一个负数，分数就会上升。</strong>'
        : `这一步“想”的概率从 <strong>${pct(before)}</strong> 变成了 <strong>${pct(p[1])}</strong>，当前损失为 ${(-Math.log(p[1])).toFixed(3)}。`,
    )
  );
}
function trainingUI() {
  return (
    head('观察两条损失曲线', '固定训练句“我想学训练”，用“我想训练”做对照。先跑 100 步，再拖动步数回看。') +
    `<div class="controls"><label class="lr">学习率 ${segments('setlr', ['0.2', '0.5', '1.0', '2.0'], [0.2, 0.5, 1, 2].indexOf(state.lr))}</label>
 <div class="row">${btn('single', '单步更新', '', 'plain')}${btn('run', '训练 100 步', 'play')}</div></div>
 <section id="trainChart">${trainingPlot()}</section>${slider('steps', '回看训练步数', state.trained, 0, 100, 1, state.trained + ' / 100')}
 <div id="trInfo">${trainTip()}</div><div id="runs">${historyTable()}</div>`
  );
}
function trainTip() {
  return explain(
    state.trained === 100
      ? `第 100 步训练损失为 <strong>${frameSet[100].train.toFixed(3)}</strong>，验证损失最低点在第 <strong>${best()}</strong> 步。想想为什么“想”之后的答案不同，验证曲线就会反弹。`
      : '每一步都用四对样本更新参数，再计算两种损失。拖动步数时，图表显示从零初始化训练到该步的实际计算结果。',
  );
}
function best() {
  return frameSet.reduce((a, v, i) => (v.valid < frameSet[a].valid ? i : a), 0);
}
function trainingPlot() {
  const n = state.trained,
    f = frameSet[n];
  const path = (k) =>
    frameSet
      .slice(0, n + 1)
      .map((v, i) => (i ? 'L' : 'M') + (40 + i * 6.4) + ',' + (185 - v[k] * 80))
      .join(' ');
  return `<div class="chartbox"><div class="legends"><span>训练损失 <b>${f.train.toFixed(3)}</b></span><span>验证损失 <b>${f.valid.toFixed(3)}</b></span></div>
 <svg class="plot" role="img" aria-label="第 ${n} 步，训练损失 ${f.train.toFixed(3)}，验证损失 ${f.valid.toFixed(3)}" viewBox="0 0 710 215">
 ${[0, 1, 2].map((v) => `<text x="10" y="${190 - v * 80}">${v}</text><path class="axis" d="M40 ${185 - v * 80}h640"/>`).join('')}
 ${[0, 25, 50, 75, 100].map((v) => `<text x="${40 + v * 6.4}" text-anchor="middle" y="209">${v}</text>`).join('')}
 ${['train', 'valid'].map((k, i) => `<path class="line ${i ? 'alt' : ''}" d="${path(k)}"/><circle cx="${40 + n * 6.4}" cy="${185 - f[k] * 80}" r="4.2" fill="var(${i ? '--green' : '--accent'})"/>`).join('')}</svg></div>`;
}
function updateFrame(n) {
  state.trained = n;
  if (n === 100) {
    state.tried[4] = true;
    state.lastLR = state.lr;
    state.rates = [...new Set([...(state.rates || []), state.lr])];
  }
  $('#trainChart').innerHTML = trainingPlot();
  $('#steps').value = n;
  $('#stepsVal').textContent = n + ' / 100';
  $('#trInfo').innerHTML = trainTip();
  if (n === 100) $('#runs').innerHTML = historyTable();
  const b = $('[data-act="run"]');
  b.innerHTML =
    icon('play') + (timer ? '暂停' : n === 100 ? '再跑一次' : n === 0 ? '训练 100 步' : '继续训练');
  save();
}
function finWeights() {
  return lab.history(state.lastLR ?? 1)[100].weights;
}
function nextProb() {
  return chartBars(lab.softmax(finWeights()[word.at(-1)], temp), -1);
}
function generationUI() {
  const last = state.lastLR;
  return (
    head(
      '从一个字开始续写',
      '选择起始字，调节温度，按概率抽取下一个字。图中展示的是当前最后一个字对应的预测。',
    ) +
    `<div class="labgrid"><div><h3>起始字</h3>${segments('seed', chars, word[0])}${slider('temp', '采样温度', temp, 0.1, 2.5, 0.1, temp.toFixed(1))}<div class="actionrow">${btn('add', '生成一字', 'spark')}${btn('add10', '生成十字', '', 'plain')}</div></div><div id="nextProb">${nextProb()}</div></div>
 <div class="output" aria-live="polite"><b>${chars[word[0]]}</b>${word
   .slice(1)
   .map((i) => chars[i])
   .join('')}</div>` +
    explain(
      (last
        ? '正在使用上次完成的 100 步训练权重，学习率 ' + last.toFixed(1) + '。'
        : '你还没有完成第 5 课训练，暂用学习率 1.0 现场计算的 100 步参考权重。') +
        '试试从“练”开始，再比较高温和低温。',
    )
  );
}
const orderLabels = ['清除梯度', '前向计算', '计算损失', '反向传播', '更新参数'];
function orderUI() {
  return (
    head('排出训练的正确顺序', '按第 5 课的写法依次点击五个操作。先清梯度，每一步都只用这一批数据。') +
    `<div class="stage order">${orderLabels.map((item, i) => `<div class="slot ${seq.includes(i) ? 'filled' : ''}"><span>${two(i + 1)}</span>${seq.includes(i) ? item : '待选择'}</div>`).join('')}</div>
 <div class="actionrow">${[2, 4, 0, 3, 1].map((i) => btn('order', orderLabels[i], '', 'plain', `data-value="${i}" ${seq.includes(i) ? 'disabled' : ''}`)).join('')}</div>
 <div id="orderInfo" role="status">${explain(seq.length === 5 ? '顺序正确！如果只想生成下一个字，可以省去损失、反向传播和更新，只需前向计算并采样。' : '当前步骤需要完成第 ' + (seq.length + 1) + ' 个操作。')}</div>
 <section class="recap"><h3>我的训练记录</h3>${statsHtml()}${btn('report', '查看学习报告', 'note', 'soft')}</section>`
  );
}
function historyRows() {
  const runs = [...(state.rates || [])];
  if (state.lastLR && !runs.includes(state.lastLR)) runs.push(state.lastLR);
  return runs
    .filter((rate) => [0.2, 0.5, 1, 2].includes(rate))
    .sort((a, b) => a - b)
    .map((rate) => {
      const h = lab.history(rate);
      const bestStep = h.reduce((a, v, i) => (v.valid < h[a].valid ? i : a), 0);
      return [rate.toFixed(1), h[100].train.toFixed(3), h[100].valid.toFixed(3), String(bestStep)];
    });
}
function historyTable() {
  const rows = historyRows();
  if (!rows.length) return '';
  return `<div class="history"><h3>100 步对照记录</h3><p>只改学习率，比较相同步数下的损失。重复相同设置会得到相同结果。</p><table><thead><tr>${['学习率', '训练损失', '验证损失', '验证损失最低步'].map((v) => `<th>${v}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function historyMarkdown() {
  const rows = historyRows();
  return rows.length
    ? '\n\n| 学习率 | 训练损失 | 验证损失 | 验证损失最低步 |\n| --- | --- | --- | --- |\n' +
        rows.map((r) => '| ' + r.join(' | ') + ' |').join('\n')
    : '';
}

function statsText() {
  if (!state.lastLR) return '暂未完成 100 步训练。到第 5 课运行一次，回来就能看到结果。';
  const h = lab.history(state.lastLR);
  return `学习率 ${state.lastLR.toFixed(1)}，完成 100 步。训练损失 ${h[0].train.toFixed(3)} → ${h[100].train.toFixed(3)}，验证损失 ${h[0].valid.toFixed(3)} → ${h[100].valid.toFixed(3)}。`;
}
function statsHtml() {
  return `<p>${statsText()}</p>`;
}
function quizPage() {
  const d = state.day,
    qs = course[d].quiz;
  if (!state.tried[d] && !state.done.includes(d)) {
    return (
      head('先完成动手练习', '完成下面的操作后，即可用 ' + qs.length + ' 道题检查理解。', '', '') +
      `<div class="notice">${icon('lab')}<p>${tasks[d]}</p>${btn('tab', '去做实验', '', 'primary', 'data-value="0"')}</div>`
    );
  }
  if (!qa && state.done.includes(d)) return successUI();
  if (!qa || qa.d !== d) qa = { d, n: 0, pick: -1, correct: 0, wrong: false };
  const { n, pick } = qa;
  if (n >= qs.length) return successUI();
  const [question, choices, answer, why] = qs[n];
  return (
    head(question, '', '第 ' + (n + 1) + ' / ' + qs.length + ' 题', '') +
    `<div class="answers">${choices.map((text, i) => `<button data-act="answer" data-value="${i}" class="answer ${pick === i ? (i === answer ? 'right' : 'wrong') : ''}" ${pick === answer ? 'disabled' : ''}><b>${'ABC'[i]}</b>${text}${pick === i ? icon(i === answer ? 'check' : 'close') : ''}</button>`).join('')}</div>
  <div aria-live="polite">${pick === answer ? explain('<strong>答对了。</strong> ' + why) + btn('advance', n === qs.length - 1 ? '完成本课' : '下一题') : pick !== -1 ? explain('再想一想。' + why + ' 重新选择就能继续。') : ''}</div>`
  );
}
function successUI() {
  const n = state.day,
    start = Math.floor(n / 7) * 7,
    all = course.slice(start, start + 7).every((_, i) => state.done.includes(i + start));
  return `<div class="success"><div class="award">${icon('cup')}</div><h2>${all ? weekName(n) + '已完成！' : '第 ' + (n + 1) + ' 课完成！'}</h2>
 <p>${state.scores[n] ?? 0} / ${course[n].quiz.length} 题一次答对，所有题目已订正。</p>
 <div class="actionrow">${btn('redo', '再测一次', 'reset', 'plain')}${all || n >= 6 ? btn('report', '学习报告', 'note', 'plain') : ''}${n < course.length - 1 ? btn('nextDay', '继续学习 · ' + course[n + 1].name) : btn('notes', '记下实验结论', 'pen')}</div></div>` + (n===55 ? Field.graduation() : '');
}
const dialog = $('#overlay');
function modal(title, body) {
  if (!dialog.open) lastFocus = document.activeElement;
  dialog.innerHTML = `<div class="dialoghead"><h2 id="modtitle">${title}</h2><button data-act="close" aria-label="关闭">${icon('close')}</button></div><div class="dialogbody">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function notes(n = state.day) {
  modal(
    '我的笔记',
    `<label for="pickDay">选择课程</label><select id="pickDay">${course.map((l, i) => `<option value="${i}" ${i === n ? 'selected' : ''}>第 ${i + 1} 课　${l.name}${state.notes[i] ? '　· 已记录' : ''}</option>`).join('')}</select>
 <textarea id="notes" aria-label="本课笔记" maxlength="12000" placeholder="记下你的预测、实际观察和下次想验证的一个问题…">${esc(state.notes[n] || '')}</textarea>
 <div id="noteInfo">${canStore ? '自动保存在当前浏览器，建议定期导出。' : '当前浏览器无法持久保存，请关闭前导出。'}</div>
 <div class="actionrow">${btn('export', '导出全部笔记', 'save', 'plain')}${btn('close', '完成')}</div>`,
  );
}
function report() {
  modal(
    '学习报告',
    `<div class="summaryscore"><strong>${state.done.length}</strong> / ${course.length} 课已完成</div>${statsHtml()}${historyTable()}${Workshop.report()}${Pretrain.report()}${RouteLab.report()}${Field.report()}
 ${course.map((l, i) => `<button class="reportline" data-act="returnDay" data-value="${i}">${icon(state.done.includes(i) ? 'check' : 'circle')}${l.name}<small>${state.done.includes(i) ? '已通过' : state.tried[i] ? '待测验' : '待练习'}</small></button>`).join('')}
 <div class="actionrow">${btn('notes', '补充笔记', 'pen', 'plain')}${btn('export', '导出 Markdown', 'save')}</div>
 <p class="fine">这里只记录网页实验。运行笔记本后，可以把实际结果写进笔记。</p>`,
  );
}
function map() {
  modal(
    '八周学习路线',
    `<p>八周共 ${course.length} 课。展开任意一周，选择你想练习的内容。</p>
 ${weekLabels.map((_, i) => weekList(i, i === Math.floor(state.day/7), true))
   .join('')}<div class="actionrow">${btn('report', '学习报告', 'chart', 'soft')}</div>`,
  );
}
function download(name, content, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function maskSummary() {
  if (!state.tried[7] && !state.done.includes(7)) return '';
  const animal = animalName();
  return `\n\n第 8 课 · 在“小${animal}爱吃”后分别接“鱼”和“草”。前四个位置输出的最大绝对差在开遮罩时为 0，关遮罩时为 ${Attention.compare(animal, false).delta.toFixed(4)}。`;
}
function exportNotes() {
  const notes = course
    .map(
      (l, i) =>
        `## 第 ${i + 1} 课 · ${l.name}\n\n${state.done.includes(i) ? '已完成，首次答对 ' + state.scores[i] + '/' + l.quiz.length + ' 题。' : state.tried[i] ? '实验已做，测验待完成。' : '待练习。'}\n\n${(state.notes[i] || '').trim() || '（暂无笔记）'}`,
    )
    .join('\n\n');
  download(
    'TokenLab-学习记录.md',
    `# 训练与推理入门 · 网页实验\n\n已完成 ${state.done.length}/${course.length} 课。\n\n${statsText()}${historyMarkdown()}${maskSummary()}${headSummary()}${Workshop.summary()}${Pretrain.summary()}${RouteLab.summary()}${Field.summary()}\n\n${notes}\n`,
    'text/markdown',
  );
}
function reset() {
  halt();
  if (state.day >= 28) Field.reset();
  else if (state.day >= 21) RouteLab.reset();
  else if (state.day >= 14) Pretrain.reset();
  else if (state.day >= 9) Workshop.reset();
  switch (state.day) {
    case 0:
      state.step = {};
      state.intro = '我想学训练';
      draftText = undefined;
      pred = 0;
      showID = false;
      break;
    case 1:
      chosen = 1;
      score = 1.5;
      break;
    case 2:
      correct = 20;
      break;
    case 3:
      gradSteps = 0;
      before = null;
      gRate = 1;
      z = chars.map(() => 0);
      break;
    case 4:
      state.trained = 0;
      state.lr = 1;
      frameSet = lab.history(1);
      break;
    case 5:
      temp = 1;
      word = [0];
      break;
    case 8:
      state.multi = initHeads();
      break;
    case 7:
      state.attn = initAttention();
      break;
    case 6:
      seq = [];
      break;
  }
  save();
  render();
}
function syncMenu() {
  const drawerOpen = narrowScreen.matches && $('#rail').classList.contains('visible');
  const expanded = narrowScreen.matches ? drawerOpen : !state.railClosed;
  document.body.classList.toggle('rail-closed', !narrowScreen.matches && !expanded);
  document.body.classList.toggle('navopen', drawerOpen);
  $('#shade').hidden = !drawerOpen;
  const button = $('#menu');
  button.title = expanded ? '收起课程目录' : '打开课程目录';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-expanded', String(expanded));
}
function closeMenu() {
  $('#rail').classList.remove('visible');
  syncMenu();
}
function toggleMenu() {
  if (narrowScreen.matches) {
    $('#rail').classList.toggle('visible');
  } else {
    state.railClosed = !state.railClosed;
    save();
  }
  syncMenu();
}
function moveStage(i) {
  if (i === 1 && !stage && (!state.step.ran || draftText !== undefined)) {
    if (!tokenize()) return;
  }
  if (i === 2 && !showID) {
    toast('先猜一猜两个“我”的编号是否相同');
    return;
  }
  if (i === 2) {
    state.step.pairs = [0];
    pred = 0;
  }
  state.step[0] = i;
  save();
  render();
  $('#tabs').scrollIntoView({ block: 'nearest' });
}
document.addEventListener('click', (e) => {
  const item = e.target.closest('[data-act]');
  if (!item) {
    if (e.target.closest('.lesson')) closeMenu();
    if (e.target === dialog && e.clientX) {
      const b = dialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        dialog.close();
    }
    return;
  }
  const id = item.dataset.act,
    i = Number(item.dataset.value);
  switch (id) {
    case 'field':
      if (item.dataset.field === 'focus') {
        document.querySelector('.fd-options button')?.focus();
      } else Field.move(item.dataset.field,i);
      break;
    case 'fieldBook': {
      const w = Math.ceil((state.day+1)/7);
      download(FieldBooks.file(w), JSON.stringify(FieldBooks.notebook(w),null,1)+'\n','application/x-ipynb+json');
      break;
    }
    case 'fieldReport':
      download('TokenLab-毕业报告.md',Field.thesis()+'\n','text/markdown');
      break;
    case 'route':
      RouteLab.move(item.dataset.field, i);
      break;
    case 'routeBook':
      download(RouteBook.file, JSON.stringify(RouteBook.notebook(), null, 1) + '\n', 'application/x-ipynb+json');
      break;
    case 'routeSave':
      RouteLab.exportRun();
      break;
    case 'ptNext':
    case 'ptStep':
    case 'ptOption':
      Pretrain.move(id, item.dataset.field, i);
      break;
    case 'ptDownload':
      download(Notebook.file, JSON.stringify(Notebook.notebook(), null, 1), 'application/x-ipynb+json');
      break;
    case 'workshop':
    case 'taskStep':
      Workshop.act(item.dataset.field, i);
      break;
    case 'subject':
    case 'verb':
    case 'headStep':
    case 'candidate':
    case 'headMode':
      changeHeads(id, i);
      break;
    case 'animal':
    case 'source':
    case 'mask':
    case 'nextAttention':
    case 'prevAttention':
      changeAttention(id, i);
      break;
    case 'theme':
      state.dark = !state.dark;
      theme();
      save();
      break;
    case 'menu':
      toggleMenu();
      break;
    case 'closeMenu':
      closeMenu();
      break;
    case 'tab':
      openTab(i);
      break;
    case 'prevDay':
      go(state.day - 1);
      break;
    case 'nextDay':
      go(state.day + 1);
      break;
    case 'returnDay':
      dialog.close();
      go(i);
      break;
    case 'map':
      map();
      break;
    case 'notes':
      notes();
      break;
    case 'close':
      dialog.close();
      break;
    case 'report':
      report();
      break;
    case 'export':
      exportNotes();
      break;
    case 'downloadCode':
      download('day_' + two(state.day + 1) + '.py', py() + '\n');
      break;
    case 'copy':
      navigator.clipboard
        ?.writeText(py())
        .then(() => toast('代码已复制'))
        .catch(() => toast('请选中代码手动复制'));
      if (!navigator.clipboard) toast('请选中代码手动复制');
      break;
    case 'reset':
      reset();
      break;
    case 'prevStage':
      moveStage(stage - 1);
      break;
    case 'nextStage':
      moveStage(stage + 1);
      break;
    case 'guessSame':
      showID = true;
      state.step.matched = true;
      save();
      render();
      break;
    case 'guessDiff':
      $('#guess').textContent = '再想想，同一个字可以复用已经分配的 ID。';
      break;
    case 'pair':
      pred = i;
      state.step.pairs = [...new Set([...(state.step.pairs ?? [0]), i])];
      if (state.step.pairs.length === 4) tried();
      save();
      render();
      break;
    case 'pick':
      chosen = i;
      score = [0, 1.5, 0.5, -0.5, 0.2][i];
      render();
      break;
    case 'gradient': {
      before = lab.softmax(z)[1];
      const grad = lab.gradient(z, 1);
      z = z.map((v, j) => v - gRate * grad[j]);
      gradSteps++;
      tried();
      render();
      break;
    }
    case 'setlr':
      halt();
      state.lr = [0.2, 0.5, 1, 2][i];
      frameSet = lab.history(state.lr);
      state.trained = 0;
      save();
      render();
      break;
    case 'single':
      halt();
      updateFrame(state.trained === 100 ? 1 : state.trained + 1);
      break;
    case 'run':
      if (timer) {
        halt();
        updateFrame(state.trained);
        break;
      }
      if (state.trained === 100) state.trained = 0;
      timer = setInterval(() => {
        if (state.trained >= 99) halt();
        updateFrame(Math.min(100, state.trained + 1));
      }, 35);
      updateFrame(state.trained);
      break;
    case 'seed':
      word = [i];
      render();
      break;
    case 'add':
    case 'add10': {
      const w = finWeights();
      if (word.length >= 81) {
        toast('已生成 80 字，重新选择起始字即可再试');
        break;
      }
      for (let j = 0; j < (id === 'add' ? 1 : 10) && word.length < 81; j++)
        word.push(lab.sample(w[word.at(-1)], temp));
      tried();
      render();
      break;
    }
    case 'order':
      if (i !== seq.length) {
        $('#orderInfo').innerHTML = explain(
          [
            '先清除上一轮留下的梯度。',
            '需要先根据输入查表得到分数。',
            '把预测与正确目标进行比较。',
            '有了损失，再求参数的梯度。',
            '最后才改变参数。',
          ][seq.length],
        );
        break;
      }
      seq.push(i);
      if (seq.length === 5) tried();
      render();
      break;
    case 'answer':
      qa.pick = i;
      if (i !== course[state.day].quiz[qa.n][2]) qa.wrong = true;
      render();
      break;
    case 'advance':
      if (!qa.wrong) qa.correct++;
      qa.n++;
      qa.wrong = false;
      qa.pick = -1;
      if (qa.n === course[state.day].quiz.length) {
        if (!state.done.includes(state.day)) state.done.push(state.day);
        state.scores[state.day] = qa.correct;
        save();
      }
      render();
      break;
    case 'redo':
      qa = { d: state.day, n: 0, pick: -1, correct: 0, wrong: false };
      render();
      break;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.final) {
    state.graduation ||= {};
    state.graduation[e.target.dataset.final] = e.target.value;
    save();
    return;
  }
  const el = e.target,
    x = Number(el.value);
  switch (el.id) {
    case 'strength': {
      const s = currentLab();
      s.strength = x;
      s.tuned = true;
      save();
      $('#strengthVal').textContent = x.toFixed(1);
      $('#attnCalc').innerHTML = attentionMath();
      footer();
      break;
    }
    case 'phrase':
      draftText = el.value;
      $('#counter').textContent = [...draftText.trim()].length + ' / 24';
      $('#rundone').textContent = '待运行';
      break;
    case 'score':
      score = x;
      tried();
      $('#scoreVal').textContent = x.toFixed(1);
      $('#predChart').innerHTML = predOutput();
      break;
    case 'correct':
      correct = x;
      tried();
      $('#correctVal').textContent = x + '%';
      $('#lossVal').textContent = (-Math.log(x / 100)).toFixed(3);
      $('#lossEq').textContent = '−ln(' + (x / 100).toFixed(2) + ')';
      $('#curve').innerHTML = lossCurve();
      break;
    case 'rate':
      gRate = x;
      $('#rateVal').textContent = gRate.toFixed(1);
      break;
    case 'steps':
      halt();
      updateFrame(x);
      break;
    case 'temp':
      temp = x;
      $('#tempVal').textContent = x.toFixed(1);
      $('#nextProb').innerHTML = nextProb();
      break;
    case 'notes':
      state.notes[$('#pickDay').value] = el.value;
      save();
      $('#noteInfo').textContent = canStore ? '已保存在本机浏览器。' : '无法本地保存，请在关闭前导出。';
      break;
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'pickDay') notes(Number(e.target.value));
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'tokenform') {
    e.preventDefault();
    tokenize();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});
dialog.addEventListener('close', () => lastFocus?.focus());

// Day 8 uses its own station state, preserving the week-one checkpoints.
const initAttention = () => ({
  stage: 0,
  animal: 0,
  strength: 2,
  masked: true,
  swapped: false,
  tuned: false,
  unmasked: false,
  verified: false,
  source: 1,
});
const currentLab = () => (state.attn ||= initAttention());
const animalName = () => (currentLab().animal ? '兔' : '猫');
function attentionPrompt() {
  const s = currentLab();
  if (s.stage === 0) return s.swapped ? '下一步 · 算权重' : '把猫换成兔';
  if (s.stage === 1) return s.tuned ? '下一步 · 验证遮罩' : '把查询强度调到 0';
  return s.verified ? '查看原理' : s.unmasked ? '重新打开遮罩' : '关闭遮罩做对照';
}
function changeAttention(action, value) {
  const s = currentLab();
  switch (action) {
    case 'animal':
      s.animal = value;
      if (s.animal === 1) s.swapped = true;
      break;
    case 'source':
      s.source = value;
      break;
    case 'mask':
      s.masked = Boolean(value);
      if (!s.masked) s.unmasked = true;
      if (s.masked && s.unmasked) {
        s.verified = true;
        tried();
      }
      break;
    case 'prevAttention':
      s.stage = Math.max(0, s.stage - 1);
      break;
    case 'nextAttention':
      if (s.stage === 0) {
        if (!s.swapped) {
          s.animal = 1;
          s.swapped = true;
        } else s.stage++;
      } else if (s.stage === 1) {
        if (!s.tuned) {
          s.strength = 0;
          s.tuned = true;
        } else s.stage++;
      } else if (s.verified) {
        openTab(1);
        return;
      } else {
        changeAttention('mask', s.unmasked ? 1 : 0);
        return;
      }
      break;
  }
  save();
  render();
}
function contextResult() {
  const word = '小' + animalName() + '爱吃';
  const a = Attention.run(word);
  const w = a.weights[3],
    p = a.predictions[3];
  const links = w
    .slice(0, 3)
    .map((weight, i) => {
      const end = 50 + i * 100,
        bend = 14 + 29 * i;
      return `<path d="M350 116 C350 ${bend - 27} ${end} ${bend - 27} ${end} 116" stroke-width="${2 + 7 * weight}" stroke="${i === 1 ? 'var(--accent)' : 'var(--rail-ink)'}" stroke-linecap="round" fill="none"/>
    <circle cx="${end}" cy="116" r="5" fill="${i === 1 ? 'var(--accent)' : 'var(--rail-ink)'}"/>`;
    })
    .join('');
  return `<div class="focus-flow"><div class="arcboard"><div class="arc-note">“吃” 分给每个字的注意力</div><svg viewBox="0 0 400 122" aria-hidden="true">${links}</svg>
 <div class="attention-tiles">${[...word].map((ch, i) => `<div class="unit c${[1, 2, 3, 0][i]}"><span class="char">${ch}</span><strong>${pct(w[i])}</strong></div>`).join('')}</div></div>
 <div class="readout"><h3>下一个字的概率</h3>
 ${[[0.5, 0.5], p].map((dist, i) => `<div class="foodrow"><span>${i ? '自注意力 · 读前文' : 'Bigram · 只看“吃”'}</span><div class="foodbar"><i style="width:${dist[0] * 100}%"></i></div><div class="foodprobs"><b>鱼 ${pct(dist[0])}</b><b>草 ${pct(dist[1])}</b></div></div>`).join('')}
 </div></div>`;
}
function attentionMath() {
  const s = currentLab();
  const word = '小' + animalName() + '爱吃',
    a = Attention.run(word, true, s.strength),
    i = s.source;
  const rows = [...word].map(
    (ch, j) =>
      `<button data-act="source" data-value="${j}" class="weightcell" aria-pressed="${i === j}"><b>${ch}</b><span>${pct(a.weights[3][j])}</span></button>`,
  );
  return `<div class="weightcells">${rows.join('')}</div>
 <div class="attn-math">
 <div>查询 Q<code>[${s.strength.toFixed(1)}, 0]</code></div><b>×</b><div>“${word[i]}” 的键 K<code>[${a.K[i].join(', ')}]</code></div>
 <b>÷ √2</b><div>匹配分数<code>${a.scores[3][i].toFixed(3)}</code></div></div>
 <p class="attn-detail">四个分数一起做 softmax 后，“${word[i]}” 的权重为 <b>${pct(a.weights[3][i])}</b>。它的值 V 是 [${a.V[i].join(', ')}]。</p>
 <div class="attn-output">4 个值向量加权求和 <strong>H = [${a.out[3].map((n) => n.toFixed(3)).join(', ')}]</strong></div>
 ${explain(s.strength === 0 ? '四个分数全为 0，四个字的权重都是 25%。把强度调回 2，看看哪一个字的权重上升最快。' : '试试调到 0。再点上方不同的字，比较它们的键 K 和值 V。分数由 Q 与 K 的点积除以 √2 得到。')}`;
}
function maskLab() {
  const s = currentLab(),
    c = animalName(),
    { rows, delta } = Attention.compare(c, s.masked);
  const text = '小' + c + '爱吃鱼',
    labels = [...text];
  return `<div class="comparison"><div class="matrixbox"><p>每行在读哪些字 · 权重 %</p>
 <div class="matrix" role="img" aria-label="注意力矩阵。吃对下一个字的权重为 ${pct(rows[0].weights[3][4])}">
 <span></span>${labels.map((ch) => `<b>${ch}</b>`).join('')}
 ${rows[0].weights.map((row, i) => `<b>${labels[i]}</b>${row.map((w, j) => `<span class="${!w ? 'hidden-cell' : ''} ${i === 3 && j === 4 ? 'probe' : ''}" style="--level:${w};color:${w > 0.55 ? 'white' : 'var(--ink)'}">${w ? (w * 100).toFixed(0) : '×'}</span>`).join('')}`).join('')}</div></div>
 <div class="measure"><span>“吃”看到未来的权重</span><b>${pct(rows[0].weights[3][4])}</b>
 ${rows.map((r, i) => `<div>小${c}爱吃<strong>${i ? '草' : '鱼'}</strong> <code>[${r.out[3].map((v) => v.toFixed(3)).join(', ')}]</code></div>`).join('')}
 <p>前四个位置最大绝对差</p><strong class="delta ${delta ? 'warn' : ''}">${delta.toFixed(4)}</strong></div></div>
 ${explain(s.masked ? '上三角的 × 表示禁止读取。句尾换了一个字，前四个位置的输出仍然完全相同。' + (s.verified ? '你已完成两组对照，可以去做测验了。' : '关掉遮罩，看看框里的那个格子。') : '“吃”提前读到了答案，所以只改最后一个字也会影响前文。这种信息泄漏会让训练成绩虚高。再打开遮罩验证一次。')}`;
}
function attentionUI() {
  const s = currentLab();
  if (s.stage === 0)
    return (
      head(
        '同一个“吃”，会接什么字？',
        '切换两句话，观察注意力权重和下一个字的概率，哪一项变了？',
        '步骤 1 / 3',
      ) +
      `<div class="switchline">${segments('animal', ['小猫爱吃', '小兔爱吃'], s.animal)}<span>二选一 · 鱼或草</span></div>
 ${contextResult()}` +
      explain(
        s.swapped
          ? '“猫”和“兔”分到的权重相同，但传回的内容不同。<strong>注意力权重和答案概率是两个不同的量。</strong>'
          : '这里给“鱼”和“草”相同的起始机会。自注意力使用手工设定的向量，只用来演示信息怎样流动。把“猫”换成“兔”试试。',
      )
    );
  if (s.stage === 1)
    return (
      head(
        '为什么第二个字更重要？',
        '调节“吃”的查询向量，点击任意一个字，查看分数是怎么算出来的。',
        '步骤 2 / 3',
      ) +
      slider('strength', '查询强度', s.strength, 0, 3, 0.1, s.strength.toFixed(1)) +
      `<div id="attnCalc">${attentionMath()}</div>`
    );
  return (
    head(
      '只换句尾，前面会变吗？',
      '比较最后一个字是“鱼”和“草”时的两组输出。高亮格子表示“吃”能分给后一个字的权重。',
      '步骤 3 / 3',
    ) +
    `<div class="switchline">${segments('mask', ['关闭遮罩', '开启遮罩'], Number(s.masked))}<span>因果遮罩</span></div>${maskLab()}`
  );
}

// Day 9. A head is ablated after attention, before the output projection.
const initHeads = () => ({
  stage: 0, animal: 0, action: 0, swapped: false,
  read: false, candidate: 0, mode: 0, removedA: false, removedB: false, restored: false,
});
const currentHeads = () => (state.multi ||= initHeads());
const headText = (s) => '小' + '猫兔'[s.animal] + '吃喝'[s.action] + '完';
const headModes = [[true, true], [false, true], [true, false], [false, false]];
const featureNames = ['猫', '兔', '吃', '喝'];

function nextHeadAction(s) {
  if (s.stage === 0) return s.swapped ? ['headStep', 1, '下一步 · 拼接'] : ['verb', 1, '把“吃”换成“喝”'];
  if (s.stage === 1)
    return s.read ? ['headStep', 2, '下一步 · 关闭一个头'] : ['candidate', (s.candidate + 1) % 4, '换个候选看分数'];
  if (!s.removedA) return ['headMode', 1, '关掉 A 头'];
  if (!s.removedB) return ['headMode', 2, '只关 B 头'];
  if (s.mode !== 0) return ['headMode', 0, '恢复两个头'];
  return ['tab', 1, '查看原理'];
}

function changeHeads(action, value) {
  const s = currentHeads();
  switch (action) {
    case 'subject':
      s.animal = value;
      break;
    case 'verb':
      s.action = value;
      if (value === 1) s.swapped = true;
      break;
    case 'headStep':
      s.stage = value;
      if (s.stage === 1 && !s.read) s.candidate = s.animal + s.action * 2;
      break;
    case 'candidate':
      if (s.candidate !== value) s.read = true;
      s.candidate = value;
      break;
    case 'headMode':
      s.mode = value;
      if (value === 1) s.removedA = true;
      if (value === 2) s.removedB = true;
      if (value === 0 && s.removedA && s.removedB) {
        s.restored = true;
        tried();
      }
      break;
  }
  save();
  $('#content').innerHTML = multiHeadUI();
  footer();
  if (action === 'headStep') $('#tabs').scrollIntoView({ block: 'nearest' });
  else $(`[data-act="${action}"][data-value="${value}"]`)?.focus({ preventScroll: true });
}

function headSummary() {
  if (!state.tried[8] && !state.done.includes(8)) return '';
  const text = headText(currentHeads());
  const lines = headModes.map((keep, i) => {
    const probs = MultiHead.run(text, keep).probs;
    return ['两头开启', '只关 A', '只关 B', '两头关闭'][i] + '　' +
      probs.map((p, j) => MultiHead.labels[j] + ' ' + pct(p)).join('，');
  });
  return `\n\n第 9 课 · “${text}”的四组对照（按当前输入计算）\n\n- ${lines.join('\n- ')}`;
}

function headWeights(text, result) {
  const rows = result.heads.map((head, i) => {
    const weights = head.weights[3];
    return `<div class="mh-row mh-${i}">
      <b>${i ? 'B 动作' : 'A 动物'}</b>
      ${weights.map((w, j) => `<div class="mh-cell ${w === Math.max(...weights) ? 'peak' : ''}">
        <span>${pct(w)}</span><i style="width:${100 * w}%"></i></div>`).join('')}
    </div>`;
  });
  return `<div class="mh-map" role="group" aria-label="完对四个字的注意力权重">
    <div class="mh-row mh-letters"><span>查询“完”</span>${[...text].map((c) => `<b>${c}</b>`).join('')}</div>
    ${rows.join('')}</div>`;
}

function headVectors(s, result) {
  const focus = s.stage === 1 ? MultiHead.pairs[s.candidate] : [];
  const row = result.joined[3];
  return `<div class="mh-vectors">${[0, 1].map((h) => `<div class="mh-${h}">
    <b>${h ? 'B · 动作' : 'A · 动物'}${s.stage === 2 && !headModes[s.mode][h] ? ' · 已关闭' : ''}</b>
    <div>${[h * 2, h * 2 + 1].map((i) => `<span class="${focus.includes(i) ? 'picked' : ''}">${featureNames[i]} <strong>${row[i].toFixed(3)}</strong></span>`).join('')}</div>
    </div>`).join('')}</div>`;
}

function headCandidates(s, result) {
  const best = Math.max(...result.probs);
  const chosen = MultiHead.pairs[s.candidate];
  const row = result.joined[3];
  const detail = s.stage === 1 ? `<div class="mh-score">
    <strong>${MultiHead.labels[s.candidate]}的分数</strong>
    <span>3 × (${chosen.map((i) => featureNames[i] + ' ' + row[i].toFixed(3)).join(' + ')}) ≈ ${result.logits[3][s.candidate].toFixed(3)}</span>
    </div>` : '';
  const items = result.probs.map((p, i) => {
    const body = `<span><b>${MultiHead.labels[i]}</b><strong>${pct(p)}</strong></span>
      <i><i style="width:${100 * p}%"></i></i>`;
    if (s.stage === 1)
      return `<button data-act="candidate" data-value="${i}" aria-pressed="${s.candidate === i}">${body}</button>`;
    return `<div class="${p === best ? 'highest' : ''}">${body}</div>`;
  });
  return `${detail}<div class="mh-probs" aria-label="下一个字的概率" aria-live="polite">${items.join('')}</div>`;
}

function multiHeadUI() {
  const s = currentHeads();
  const text = headText(s);
  const result = MultiHead.run(text, headModes[s.stage === 2 ? s.mode : 0]);
  const instructions = [
    ['先猜一猜，哪个头会变？', '把“吃”换成“喝”。比较“完”分给每个字的注意力，再看下一个字的预测。'],
    ['两组数怎么拼出一个答案？', '每个头带回两个数。点下方不同的候选字，看输出矩阵从四个分量中取了哪两个。'],
    ['去掉一条线索，还能分清什么？', '先只关 A，再只关 B，比较并列第一的两个字。最后恢复两个头，解锁测验。'],
  ];
  const controls = `<div class="mh-controls">
    <div role="group" aria-label="动物">${segments('subject', ['猫', '兔'], s.animal)}</div>
    <div role="group" aria-label="动作">${segments('verb', ['吃', '喝'], s.action)}</div>
    <strong>${text}<span>？</span></strong></div>`;
  let lab, note;
  if (s.stage === 0) {
    lab = headWeights(text, result);
    note = s.swapped
      ? '权重条没动！“吃”和“喝”的键相同，值却不同。<strong>B 头带回的内容变了</strong>，A 头的输出保持不变。下一步把两组数拆开看。'
      : '每一行各有 100% 的注意力。A 头侧重动物，B 头侧重动作。这里的分工和四个候选字都由我们手工设定。';
  } else if (s.stage === 1) {
    lab = headVectors(s, result);
    note = '高亮的两个分量参与了这个字的打分。四个分数一起做 softmax，才得到这四个概率。试试只改动物，看看哪两个数对调了。';
  } else {
    lab = `<div class="mh-modes">${segments('headMode', ['全开', '只关 A', '只关 B', '全关'], s.mode)}</div>` + headVectors(s, result);
    note = [
      s.restored ? '<strong>对照完成。</strong> 两条线索都恢复了。试试换一个句子再做一次，或去做测验。' : '这里把关闭的头输出的两个数都置零，保留其他参数。先想想，只留下动作时，哪两个字会并列？',
      `只剩“${text[2]}”的线索，${s.action ? '奶和水' : '鱼和草'}并列第一。换一下动物，预测还会变吗？`,
      `只剩“${text[1]}”的线索，${s.animal ? '草和水' : '鱼和奶'}并列第一。换一下动作，预测还会变吗？`,
      '两个头都关闭时，四个分数都是 0。softmax 把概率平均分给四个候选字。',
    ][s.mode];
  }
  return head(...instructions[s.stage], '步骤 ' + (s.stage + 1) + ' / 3') +
    `<div class="mh-lab">${controls}${lab}${headCandidates(s, result)}</div>` + explain(note);
}

function fromHash() {
  const match = location.hash.match(/^#day([1-9]\d*)$/);
  return match && Number(match[1]) <= course.length ? Number(match[1]) - 1 : null;
}
window.addEventListener('hashchange', () => {
  if (fromHash() !== null) changeDay(fromHash());
});
if (fromHash() !== null && fromHash() !== state.day) {
  state.day = fromHash();
  state.tab = 0;
  save();
}
// A direct guide link opens the code tab once. Later reloads follow the saved tab.
const entry = new URL(location.href);
if (entry.searchParams.get('guide') === 'mac' && fromHash() >= 14) {
  state.tab = 2;
  save();
  entry.searchParams.delete('guide');
  history.replaceState(null, '', entry);
}
if (!location.hash) history.replaceState(null, '', '#day' + (state.day + 1));
document.addEventListener('change', event => {
  if (event.target.id === 'route-file') RouteLab.importFile(event.target.files[0]);
});
narrowScreen.addEventListener('change', closeMenu);
render();
if (!canStore) toast('浏览器没有开放存储权限，请及时导出笔记');
