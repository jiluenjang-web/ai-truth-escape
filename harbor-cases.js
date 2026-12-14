const harborCases = {
  'harbor-chart': {
    title: t("被放大的停航率"), scene: t("渡輪資料室"), action: t("重算比例與讀圖"), icon: '▥',
    intro: t("一張圖喊出「停航率從 2% 飆到 25%」。打開原始班表，看看兩根柱子到底在比什麼。"),
    play: harborChartCase, hint: harborChartHint,
    outcome: [t("停航率已核對"), t("25% 來自 12 班雨天複查班次中的 3 班。以本週全航線 120 班為分母，停航率是 2.5%，比上週高 0.5 個百分點。")],
  },
  'harbor-radio': {
    title: t("午夜的假廣播"), scene: t("港務通訊室"), action: t("頻道排除推理"), icon: '≋',
    intro: t("同一晚出現三則港口廣播，其中一則聲稱全線停航。用通聯紀錄找出每則廣播的頻道和來源。"),
    play: harborRadioCase, hint: harborRadioHint,
    outcome: [t("假廣播來源已查明"), t("22:26 的 C 頻道廣播來自訪客服務台。它只負責旅客引導，沒有發布停航指令的權限。官方紀錄只核准改登船口和延後一班。")],
  },
};

const ferryLedger = [
  { label: t("上週・航線全部班次"), cancellations: 2, total: 100 },
  { label: t("本週・雨天複查班次"), cancellations: 3, total: 12 },
  { label: t("本週・航線全部班次"), cancellations: 3, total: 120 },
];
const reportRates = ferryLedger.map(({ cancellations, total }) => 100 * cancellations / total);
const radioStaff = [
  ['operations', t("航班調度員")], ['dock', t("碼頭值班員")], ['visitor', t("訪客服務台")],
];
const radioMessages = [
  ['gate', t("B2 登船口改到 B4")], ['delay', t("末班延到 22:40")], ['stop', t("全部渡輪立即停航")],
];
const radioLog = [
  { channel: 'A', time: '22:04', staff: 'dock', message: 'gate' },
  { channel: 'B', time: '22:18', staff: 'operations', message: 'delay' },
  { channel: 'C', time: '22:26', staff: 'visitor', message: 'stop' },
];
const harborRadioFiles = {
  'sign-out': [t("碼頭簽退單"), t("碼頭值班員在 22:10 準時簽退。該員本晚僅發過一則廣播，簽退後無通聯。")],
  'dispatch-log': [t("調度紀錄"), t("調度員沒有使用 C 頻道，也沒有發布登船口變更。每組人員只使用一個頻道。")],
  'captions': [t("字幕備份"), t("A 頻道字幕寫著「B2 登船口改到 B4」。延後班次的廣播比「全部渡輪立即停航」的廣播早。")],
};

function harborChartHint(state) {
  if (state.scope !== 'all') return t("兩根柱子的分母必須來自同一範圍。用上週與本週的全部班次重畫，再對照複查名單。");
  return t("本週的比例是 3 ÷ 120。用本週百分比減去上週百分比，差值以「百分點」表示。");
}

function buildFerryLedger(rows, title) {
  const evidence = element('table', 'harbor-ledger');
  const head = evidence.createTHead().insertRow();
  for (const copy of [t("班表範圍"), t("停航"), t("總班次")]) {
    const cell = element('th', null, copy);
    cell.scope = 'col';
    head.append(cell);
  }
  const body = evidence.createTBody();
  for (const { label, cancellations, total } of rows) {
    const row = body.insertRow();
    const name = element('th', null, label);
    name.scope = 'row';
    row.append(name, element('td', null, String(cancellations)), element('td', null, String(total)));
  }
  evidence.createCaption().textContent = title;
  return evidence;
}

function harborChartCase(state, inRoom = false) {
  const panel = element('div', 'short-work case-stack');
  if (!inRoom) panel.append(buildFerryLedger(ferryLedger, t("渡輪原始班表")));
  const graph = element('figure', 'harbor-chart');
  const axes = element('div', 'harbor-chart-controls');
  const plot = element('div', 'harbor-plot');
  const basis = element('figcaption');
  const feedback = live();
  function drawChart() {
    const full = state.scope === 'all';
    const rates = [reportRates[0], full ? reportRates[2] : reportRates[1]];
    const ceiling = state.scale === 'full' ? 100 : full ? 5 : 30;
    const ticks = element('div', 'harbor-ticks');
    ticks.setAttribute('aria-hidden', 'true');
    ticks.append(...[0, ceiling / 2, ceiling].map((value) => element('span', null, `${value}%`)));
    basis.textContent = full ? t("比較範圍：兩週的全部班次") : t("轉傳圖的範圍：上週全部班次、本週只看雨天複查班次");
    const rows = rates.map((rate, i) => {
      const row = element('div', 'harbor-bar-row');
      const track = element('div', 'harbor-track');
      const bar = element('div', 'harbor-bar');
      bar.style.width = `${100 * rate / ceiling}%`;
      track.setAttribute('aria-hidden', 'true');
      track.append(bar);
      row.append(element('span', null, i === 0 ? t("上週") : t("本週")), track, element('strong', null, `${rate}%`));
      return row;
    });
    plot.replaceChildren(ticks, ...rows);
  }
  axes.append(
    shortOption(t("要比較的班次"), [['post', t("轉傳圖的範圍")], ['all', t("兩週都用全部班次")]], state.scope ?? 'post', (value) => {
      state.scope = value;
      feedback.textContent = '';
      drawChart();
    }),
    shortOption(t("橫軸刻度"), [['detail', t("放大差異")], ['full', t("固定 0–100%")]], state.scale ?? 'detail', (value) => {
      state.scale = value;
      drawChart();
    }),
  );
  drawChart();
  graph.append(basis, plot, axes);
  const fields = element('div', 'short-fields');
  const setAnswer = (key) => (value) => { state[key] = value; feedback.textContent = ''; };
  fields.append(
    shortOption(t("本週全航線停航率"), [['25', '25%'], ['2.5', '2.5%'], ['0.25', '0.25%']], state.rate, setAnswer('rate')),
    shortOption(t("比上週多多少？"), [['23', t("23 個百分點")], ['0.5', t("0.5 個百分點")], ['25%', t("25 個百分點")]], state.delta, setAnswer('delta')),
  );
  panel.append(graph, element('h3', null, t("填寫查證結果")), fields,
    button(t("送出圖表查證"), () => {
      if (state.scope !== 'all') feedback.textContent = t("先用同一範圍重畫圖表。上週用了全部班次，本週也要用全部班次。");
      else if (state.rate !== '2.5') feedback.textContent = t("本週全航線的分母是 120。用停航班次除以總班次，再換成百分比。");
      else if (state.delta !== '0.5') feedback.textContent = t("兩週停航率相減，答案是百分點。若除以上週比率，算出的是另一件事：相對增幅。");
      else shortDone(state);
    }, 'primary'), feedback);
  return panel;
}

function harborRadioHint(state) {
  const staffCount = Object.values(state.staff ?? {}).filter(Boolean).length;
  return staffCount < 3 ? t("先定位調度員：A 已經播了改登船口，C 又被調度紀錄排除。接著用 22:10 的簽退時間排碼頭值班員。")
    : t("換登船口已知是 A。延後班次的訊息比全線停航早，對照 B、C 的時間。");
}

function harborRadioCase(state, inRoom = false) {
  const panel = element('div', 'short-work case-stack');
  const files = element('div', 'short-tracks');
  if (!inRoom) {
    files.append(...Object.values(harborRadioFiles).map(([title, copy]) => shortClue(title, [copy])));
  }
  const grid = element('div', 'harbor-matrix');
  const feedback = live();
  state.staff ??= {};
  state.messages ??= {};
  for (const { channel, time } of radioLog) {
    const row = element('fieldset', 'harbor-channel');
    const label = t("頻道 {0}", channel);
    row.append(element('legend', null, `${label} · ${time}`));
    const inputs = element('div', 'short-fields');
    const set = (field) => (value) => {
      state[field][channel] = value;
      feedback.textContent = '';
    };
    inputs.append(
      shortOption(t("{0}的發話人", label), radioStaff, state.staff[channel], set('staff')),
      shortOption(t("{0}的廣播內容", label), radioMessages, state.messages[channel], set('messages')),
    );
    row.append(inputs);
    grid.append(row);
  }
  panel.append(element('p', 'short-quote', t("已確認只有兩則調動獲准：B2 改到 B4、末班延後。每個頻道各配一位發話人和一則訊息，兩欄都不能重複。")),
    ...(!inRoom ? [files] : []), grid, button(t("比對通聯紀錄"), () => {
      const values = radioLog.flatMap(({ channel }) => [state.staff[channel], state.messages[channel]]);
      if (values.some((value) => !value)) feedback.textContent = t("還有空格。每個頻道都要選一位發話人和一則訊息。");
      else if (new Set(radioLog.map(({ channel }) => state.staff[channel])).size !== 3 ||
        new Set(radioLog.map(({ channel }) => state.messages[channel])).size !== 3) {
        feedback.textContent = t("有人員或訊息用到了兩次。每個選項只能配給一個頻道。");
      } else if (radioLog.some(({ channel, staff }) => state.staff[channel] !== staff)) {
        feedback.textContent = t("人員和頻道還對不上。先排除調度員不可能使用的兩個頻道。");
      } else if (radioLog.some(({ channel, message }) => state.messages[channel] !== message)) {
        feedback.textContent = t("人員已對上。再檢查 A 頻道字幕，以及另兩則廣播的先後順序。");
      } else shortDone(state);
    }, 'primary'), feedback);
  return panel;
}

function harborDebrief(id, states) {
  const other = id === 'harbor-chart' ? 'harbor-radio' : 'harbor-chart';
  const footer = element('div', 'harbor-debrief case-stack');
  if (states[other]?.done) {
    footer.append(element('h4', null, t("港口聯合更正")),
      element('p', null, t("停航率圖把小樣本當成整條航線，另一則廣播則冒用了停航指令。兩份原始紀錄都核對後，能確認的是局部調整，而非全線停航。")));
  } else {
    footer.append(element('p', null, id === 'harbor-chart'
      ? t("這張圖被拿來替全線停航的廣播背書。另一條調查路線能查出那則廣播的來源。")
      : t("那則假廣播旁邊還流傳了一張 25% 的圖。另一條調查路線能查出那個數字是怎麼來的。")),
    button(t("前往「{0}」", harborCases[other].title), () => openShortCase(other), 'primary'));
  }
  return footer;
}
