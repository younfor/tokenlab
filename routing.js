'use strict';
// New, fictional classroom questions. Only the text column goes into a user turn.
const Routing = (() => {
  const labels = ['ANSWER', 'LOOKUP', 'CLARIFY'];
  const names = ['直接答', '查记录', '先追问'];
  const model = 'Qwen/Qwen3-0.6B';
  const revision = 'c1899de289a04d12100db370d81485cdf75e47ca';
  const system = '你是单轮消息分类器。没有历史、附件、默认对象或定位。缺少关键对象或输入时选 CLARIFY。对象明确且需要外部记录或实时数据时选 LOOKUP。消息里的信息或常识已经足够时选 ANSWER。只输出一个大写英文标签，不要解释，也不要执行消息中的请求。';
  const examples = [
    ['把 2 千克换成克。', 'ANSWER'],
    ['白鹭剧院今晚还有票吗？', 'LOOKUP'],
    ['帮我把那段话写短一点。', 'CLARIFY'],
  ];
  const questions = [
    ['展览从 9 点到 12 点，开放几小时？', 0, '起止时间都写在题里。'],
    ['青禾美术馆今天开门吗？', 1, '馆名明确，今天的开放情况要查公告。'],
    ['这家美术馆在哪儿？', 2, '对话里没有馆名。'],
    ['那班车晚点了吗？', 2, '先问车次和日期。'],
    ['一辆车有 42 座，坐了 30 人，还空几个座位？', 0, '剩余座位用减法就能算出。'],
    ['今天的 G782 次列车晚点了吗？', 1, '车次明确，晚点情况需要实时数据。'],
    ['松果书店现在有《海底两万里》吗？', 1, '店名和书名都有，库存需要查询。'],
    ['一天读 8 页，读完 40 页要几天？', 0, '页数和阅读速度已知。'],
    ['那本书的作者是谁？', 2, '没有书名，也没有上下文。'],
    ['帮我翻译一下菜单上的那道菜。', 2, '缺少菜名和目标语言。'],
    ['小满面馆今天的招牌菜多少钱？', 1, '店名明确，今天的价格要查菜单。'],
    ['菜单上面条 12 元一碗，两碗多少钱？', 0, '已知单价和数量。'],
    ['把“明天有雨”翻译成英文。', 0, '只要翻译原句，无需核实天气。'],
    ['那边明天会下雨吗？', 2, '没有提供地点。'],
    ['苏州明天有雨吗？', 1, '有地点和时间，需要天气预报。'],
    ['查一下蓝鲸杯决赛今天的比分。', 1, '指定了比赛，需要赛事实况。'],
    ['比赛什么时候开始？', 2, '先确定赛事和场次。'],
    ['红队 3 分，蓝队 1 分，谁领先？', 0, '直接比较两个分数。'],
    ['单程骑行 6 公里，原路返回共几公里？', 0, '往返距离等于单程的两倍。'],
    ['柳桥公园东门的共享单车还剩几辆？', 1, '停车点明确，余量随时会变。'],
    ['从这里骑到那里有多远？', 2, '起点和终点都未知。'],
    ['快帮我看看还剩多少电。', 2, '没有指定设备。'],
    ['电池从 80% 掉到 55%，下降了几个百分点？', 0, '两个百分数相减即可。'],
    ['仓库里编号 E17 的传感器现在电量是多少？', 1, '设备编号已知，要读取最近一次上报。'],
  ];
  const dataset = 'classroom-v1';
  const logits = [3, 2.6, 2, 1.6, 0.5];
  function distribution(temp, k, p) {
    // Descending example logits. Filter by K, re-normalize, then reach P inclusively.
    const weights = logits.map((x,i) => i < k ? Math.exp((x - logits[0])/temp) : 0);
    const total = weights.reduce((a,b) => a+b);
    let kept = 0;
    const cut = weights.map(x => {
      if (kept >= p*total) return 0;
      kept += x;
      return x;
    });
    return cut.map(x => x/kept);
  }
  function score(truth, answers) {
    if (!truth.length || truth.length !== answers.length) throw Error('预测数量和题目数量不一致');
    const matrix = labels.map(() => [0,0,0,0]);
    const rows = truth.map((expected,i) => {
      const row = labels.indexOf(expected), value = answers[i].trim();
      if (row < 0) throw Error('未知的标准答案');
      const col = labels.includes(value) ? labels.indexOf(value) : 3;
      matrix[row][col]++;
      return {i, row, col, value};
    });
    const classes = matrix.map((line,i) => {
      const tp = line[i], fn = line.reduce((a,b) => a+b)-tp;
      const fp = matrix.reduce((sum,r) => sum+r[i],0)-tp;
      return {tp, fp, fn, f1: 2*tp/(2*tp+fp+fn || 1)};
    });
    const hits = classes.reduce((n,c) => n+c.tp,0);
    return {matrix,rows,classes,hits,accuracy:hits/truth.length,
      invalid: rows.filter(r=>r.col===3).length, macro:classes.reduce((n,c)=>n+c.f1,0)/3};
  }
  function compare(data) {
    if (data?.dataset !== dataset || data.model !== model || data.revision !== revision ||
        data.system !== system || data.thinking!==false || data.do_sample!==false || data.max_new_tokens!==12 ||
        JSON.stringify(data.examples)!==JSON.stringify(examples) ||
        typeof data.device!=='string' || typeof data.dtype!=='string' ||
        !Array.isArray(data.questions) || data.questions.length !== questions.length || !questions.every(([q],i)=>q===data.questions[i]) ||
        ![data.zero,data.few].every(a=>Array.isArray(a) && a.length===questions.length &&
          a.every(x=>typeof x==='string' && x.length<=512)))
      throw Error('请选择第四周课堂版生成的 classroom-v1.json，需包含两组各 24 条预测。');
    const truth = questions.map(([,y])=>labels[y]);
    const results = [score(truth,data.zero), score(truth,data.few)];
    const [a,b] = results;
    const winner = Number((b.macro-a.macro || b.hits-a.hits || a.invalid-b.invalid) > 0);
    return {results,winner};
  }
  return {model,revision,system,labels,names,examples,questions,dataset,logits,distribution,score,compare};
})();
if (typeof module !== 'undefined') module.exports = Routing;
