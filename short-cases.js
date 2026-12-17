const shortCases = {
  page47: page47.card,
  interview: { title: t("被剪接的訪談"), scene: t("社區錄音室"), action: t("重排錄音片段"), icon: '▥',
    intro: t("短影片說受訪者支持取消夜間公車。找出剪接點，還原他說的話。") },
  notice: { title: t("失效的活動公告"), scene: t("市民活動中心"), action: t("核對公告版本"), icon: '▤',
    intro: t("群組有三張活動公告。志工快到場了，幫他們找出應該去哪裡報到。") },
  photo: { title: t("被借用的暴雨照"), scene: t("河岸巡查站"), action: t("比對地圖與舊照"), icon: '◫',
    intro: t("一張淹水照被說成是今天拍的。先找出拍攝地點，再查照片是哪一天留下的。") },
  ...harborCases,
};

const interviewClips = {
  B: { cue: t("一陣椅子移動聲"), text: t("但我不支持取消夜間公車。") },
  A: { cue: t("片頭有主持人的提問聲"), text: t("如果新路線可以多停一站，") },
  C: { cue: t("主持人的聲音已停，還沒出現椅子聲"), text: t("我支持調整夜間公車的路線。") },
};
const interviewOrder = ['A', 'C', 'B'];
const noticeFiles = [
  { id: 'forward', title: t("群組轉傳的海報"), notes: [t("活動：夜間修理市集　案號：R14"), t("11/14 14:00・戶外廣場。頁腳是 11/05 發布的第 1 版。")] },
  { id: 'draft', title: t("昨晚的工作群截圖"), notes: [t("活動：夜間修理市集　案號：R14"), t("草稿更新於 11/13 20:40。提議安排 11/14 16:00、三樓禮堂，備註「等場務確認」。")] },
  { id: 'receipt', title: t("場務核准回條"), notes: [t("案號 R14 的第 2 版已核准，原海報作廢。"), t("11/13 18:20 登記。場地改為 B 館，志工在開放入場前 30 分鐘報到。")] },
  { id: 'door', title: t("B 館入口電子看板"), notes: [t("11/14　16:00 開放入場"), t("活動：夜間修理市集　案號：R14　版本：第 2 版")] },
];
const photoMap = [
  ['A1', t("舊糖倉")], ['A2', t("北岸步道")], ['A3', t("觀景台")],
  ['B1', t("雙拱橋")], ['B2', t("水門")], ['B3', t("圓頂涼亭")],
  ['C1', t("自行車道")], ['C2', t("南岸碼頭")], ['C3', t("潮位塔")],
];
const photoArchive = [
  { id: 'today', title: t("11/14・南岸例行巡查"), site: 'C2', marks: t("圓頂涼亭、白色欄杆。水位刻度 1.1 米。") },
  { id: 'exercise', title: t("08/19・河岸防汛演練"), site: 'C2', marks: t("雙拱橋、條紋潮位塔。塔下方有橘色浮標。水位刻度 2.4 米。") },
  { id: 'festival', title: t("08/19・夜間市集側拍"), site: 'B2', marks: t("雙拱橋、廣場棚架和紫色旗子。水位刻度 2.4 米。") },
];

const shortSaveKey = 'ai-truth-escape:short-cases';
let activeShort = null;
let shortState = readShortCases();

function readShortCases() {
  try {
    const saved = JSON.parse(localStorage.getItem(shortSaveKey));
    return saved && typeof saved === 'object' ? saved : {};
  } catch { return {}; }
}

function saveShortCases() {
  let failed = false;
  try {
    shortState = { ...readShortCases(), [activeShort]: shortState[activeShort] };
    localStorage.setItem(shortSaveKey, JSON.stringify(shortState));
  } catch { failed = true; }
  byId('short-save-status').hidden = !failed;
  byId('short-room-save-status').hidden = !failed;
}

function drawCaseCards() {
  const mainCards = [];
  const harborCards = [];
  for (const [id, data] of Object.entries(shortCases)) {
    const card = element('button', `lobby-case theme-${id}`);
    card.type = 'button';
    card.id = `short-card-${id}`;
    card.addEventListener('click', () => openShortCase(id));
    const art = element('span', 'case-symbol', data.icon);
    art.setAttribute('aria-hidden', 'true');
    const copy = element('span', 'case-card-copy');
    const status = shortState[id]?.done ? t("已解開 · ") : shortState[id] ? t("可續玩 · ") : '';
    const isHarbor = Object.hasOwn(harborCases, id);
    copy.append(element('span', 'case-card-place', `${data.scene} · 3D`), element('strong', null, data.title),
      element('span', 'case-card-type', `${status}${data.action}`));
    card.append(art, copy);
    (isHarbor ? harborCards : mainCards).push(card);
  }
  byId('short-case-cards').replaceChildren(...mainCards);
  byId('harbor-case-cards').replaceChildren(...harborCards);
}

function openShortCase(id) {
  stopShortRoom();
  activeShort = id;
  shortState = { ...shortState, ...readShortCases() };
  const state = shortState[id] ??= {};
  sound.select(id,state.done);
  byId('lobby').hidden = true;
  byId('short-game').hidden = false;
  document.body.classList.add('playing-short');
  renderShortCase();
  saveShortCases();
  byId(state.done ? 'short-outcome' : 'short-title').focus();
  if (!shortRoomRetry && state.view !== 'flat') enterShortRoom();
}

function leaveShortCase() {
  sound.select('lobby');
  const previous = activeShort;
  stopShortRoom();
  stopShortAudio();
  activeShort = null;
  byId('short-game').hidden = true;
  byId('lobby').hidden = false;
  document.body.classList.remove('playing-short');
  drawCaseCards();
  byId(`short-card-${previous}`).focus();
}

function stopShortAudio(except) {
  for (const audio of document.querySelectorAll('#short-game audio, #short-dialog audio')) {
    if (audio !== except) { audio.pause(); sound.stopVoice(audio); }
  }
}

function setShortChoice(select, values, current, change) {
  select.append(new Option(t("請選擇"), ''));
  for (const [id, label] of values) select.append(new Option(label, id));
  select.value = current ?? '';
  select.addEventListener('change', () => { change(select.value); saveShortCases(); });
}

function shortOption(label, options, current, onChange) {
  const wrap = element('label', 'short-select', label);
  const select = element('select');
  setShortChoice(select, options, current, onChange);
  wrap.append(select);
  return wrap;
}

function shortClue(title, paragraphs) {
  const box = element('details', 'short-clue');
  box.append(element('summary', null, title), ...paragraphs.map((copy) => element('p', null, copy)));
  return box;
}

function shortHint(id, state) {
  if (state.done) return t("已完成查證。可回首頁選另一則短篇。");
  if (id === "page47") return page47.hint(state);
  if (Object.hasOwn(harborCases, id)) return harborCases[id].hint(state);
  if (id === 'interview') return state.reconstructed ? t("比對「我支持」接的是哪個動作，再看最後一段的「不」。")
    : t("片頭有主持人的聲音，最後才有椅子聲。用這兩個聲響確定頭尾。");
  if (id === 'notice') return state.location ? t("去看 B 館的入場時間，再依核准回條往前算志工報到時間。")
    : t("先找寫了「已核准」的回條。草稿即使更新得比較晚，也還在等確認。");
  return state.site ? t("有兩筆同日紀錄。比對拍攝格子、畫面物件和水位，不要只看照片日期。")
    : t("地圖以上方為北。照片拍攝點在橋的東南方、潮位塔的正西邊。");
}

function shortDone(state) {
  state.done = true;
  sound.clear();
  if (shortRoomIsOpen) {
    saveShortCases();
    showShortSolved();
    return;
  }
  renderShortCase();
  saveShortCases();
  byId('short-outcome').focus();
}

function renderShortCase() {
  stopShortAudio();
  const id = activeShort;
  const state = shortState[id];
  const data = shortCases[id];
  const container = byId('short-game');
  container.className = `short-game theme-${id}`;
  const frame = element('div', 'short-frame');
  const bar = element('div', 'short-top');
  bar.append(button(t("回案件首頁"), leaveShortCase, 'secondary'));
  const enter = button(shortRoomRetry ? (inEnglish ? 'Retry 3D' : '重試 3D') : t("走進 3D 場景"), enterShortRoom, 'primary');
  enter.id = 'short-enter-room';
  bar.append(enter);
  const guidance = live('short-hint');
  guidance.hidden = true;
  const hintButton = button(t("提示"), () => {
    guidance.hidden = !guidance.hidden;
    guidance.textContent = guidance.hidden ? '' : shortHint(id, state);
    hintButton.setAttribute('aria-expanded', String(!guidance.hidden));
  }, 'secondary');
  hintButton.setAttribute('aria-expanded', 'false');
  if (!state.done) bar.append(hintButton);
  const header = element('header', 'short-header');
  const heading = element('h2', null, data.title);
  heading.id = 'short-title';
  heading.tabIndex = -1;
  header.append(element('p', 'lobby-kicker', data.scene), heading, element('p', null, data.intro));
  const saveStatus = live('case-feedback');
  saveStatus.id = 'short-save-status';
  saveStatus.textContent = t("這個瀏覽器目前無法儲存短篇進度。");
  saveStatus.hidden = true;
  const roomStatus = live('mode-note');
  roomStatus.id = 'short-room-status';
  const view = state.done ? shortOutcome(id) : shortPuzzle(id)(state);
  frame.append(bar, header, guidance, saveStatus, roomStatus, view);
  container.replaceChildren(frame);
}

function shortPuzzle(id) {
  return harborCases[id]?.play ?? { page47: page47.play, interview: interviewCase, notice: noticeCase, photo: photoCase }[id];
}

function shortRecording(file, label) {
  const audio = element('audio', 'short-audio');
  audio.src = `interview/${inEnglish ? 'en/' : ''}${file}.mp3`;
  audio.controls = true;
  audio.preload = 'none';
  audio.setAttribute('aria-label', label);
  audio.addEventListener('play', () => stopShortAudio(audio));
  return audio;
}

function interviewTranscript(id) {
  const { cue, text } = interviewClips[id];
  return [t("聽到{0}。", cue), t("逐字稿：「{0}」", text)];
}

function interviewCase(state, inRoom = false) {
  const panel = element('div', 'short-work case-stack');
  const viral = element('div', 'short-quote');
  viral.append(element('p', null, t("流傳短片：「我支持……取消夜間公車。」")), shortRecording('edited', t("播放流傳短片")));
  panel.append(viral, element('p', null, t("可播放遊戲重製音檔，也可以直接讀逐字稿。")));
  if (!inRoom) {
    const tracks = element('div', 'short-tracks');
    for (const id of Object.keys(interviewClips)) {
      const card = shortClue(t("片段 {0}", id), interviewTranscript(id));
      card.append(shortRecording(id.toLowerCase(), t("播放片段 {0}", id)));
      tracks.append(card);
    }
    panel.append(tracks);
  }
  const rebuiltId = inRoom ? 'short-room-rebuilt' : 'short-rebuilt';
  const feedback = live();
  if (!state.reconstructed) {
    const slots = element('div', 'short-fields');
    state.order ??= ['', '', ''];
    const options = Object.keys(interviewClips).map((id) => [id, t("片段 {0}", id)]);
    interviewOrder.forEach((_, i) => slots.append(shortOption(t("第 {0} 段", i + 1), options, state.order[i], (value) => {
      state.order[i] = value;
      feedback.textContent = '';
    })));
    panel.append(element('h3', null, t("還原錄音順序")), slots, button(t("確認錄音順序"), () => {
      if (!interviewOrder.every((id, i) => id === state.order[i])) {
        feedback.textContent = t("順序還接不起來。比對主持人和椅子聲在第幾段。");
        return;
      }
      state.reconstructed = true;
      if (inRoom) revealShortStation('console');
      else renderShortCase();
      saveShortCases();
      byId(rebuiltId).focus();
    }, 'primary'));
  } else {
    const full = element('p', 'short-quote', interviewOrder.map((id) => interviewClips[id].text).join(sentenceGap));
    full.id = rebuiltId;
    full.tabIndex = -1;
    panel.append(element('h3', null, t("還原後的訪談")), full, shortRecording('full', t("播放還原後的訪談")),
      element('h3', null, t("該怎麼更正？")));
    for (const [i, label] of [t("他支持調整路線，但反對取消夜間公車。"), t("他支持取消夜間公車，也不希望多設一站。"), t("他拒絕談公車政策，短片只是猜測。")].entries()) {
      panel.append(button(label, () => {
        if (i === 0) shortDone(state);
        else feedback.textContent = t("再對照「我支持」後面接的詞，並保留「不支持」的否定。");
      }, 'secondary'));
    }
  }
  panel.append(feedback);
  return panel;
}

function noticeCase(state, inRoom = false) {
  const panel = element('div', 'short-work case-stack');
  if (!inRoom) {
    const evidence = element('div', 'short-tracks');
    evidence.append(...noticeFiles.map(({ title, notes }) => shortClue(title, notes)));
    panel.append(evidence);
  }
  const inputs = element('div', 'short-fields');
  const feedback = live();
  const choice = (key) => (value) => { state[key] = value; feedback.textContent = ''; };
  inputs.append(shortOption(t("報到地點"), [['plaza',t("戶外廣場")],['b',t("B 館")],['hall',t("三樓禮堂")]], state.location, choice('location')),
    shortOption(t("報到時間"), [['14:00','14:00'],['15:30','15:30'],['16:00','16:00']], state.time, choice('time')),
    shortOption(t("以哪一份作為變更依據？"), noticeFiles.map(({ id, title }) => [id, title]), state.source, choice('source')));
  panel.append(element('h3', null, t("更新志工報到站")), inputs, button(t("送出報到指引"), () => {
    if (!state.location || !state.time || !state.source) feedback.textContent = t("請選擇地點、時間及變更依據。");
    else if (state.source !== 'receipt') feedback.textContent = t("還需要一份能證明場地變更已核准的文件。");
    else if (state.location !== 'b') feedback.textContent = t("報到地點跟核准回條不一致。");
    else if (state.time !== '15:30') feedback.textContent = t("入口看板寫的是開放入場時間。回條另外說了志工要提早多久。");
    else shortDone(state);
  }, 'primary'), feedback);
  return panel;
}

function riverPhotoEvidence() {
  const snapshot = element('figure', 'river-photo');
  const image = element('img');
  image.src = 'river-evidence.jpg';
  image.alt = t("河面照片，雙拱橋在左後方、條紋潮位塔在右側，水中有一顆橘色浮標。");
  snapshot.append(image, element('figcaption', null, t("貼文聲稱「今天河岸又淹水」。巡查員從同一段影像辨認出 2.4 米的水位刻度。")));
  return snapshot;
}

function riverSurveyNote() {
  return element('p', null, t("地圖上方是北。巡查員判讀，拍攝點在橋的東南側，往正東看可見潮位塔。"));
}

function buildPhotoArchive() {
  const sources = element('div', 'short-tracks');
  sources.append(...photoArchive.map(({ title, site, marks }) => shortClue(title, [t("相機定位：{0}", site), marks])));
  return sources;
}

function photoCase(state, inRoom = false) {
  const panel = element('div', 'short-work case-stack');
  const feedback = live();
  if (!inRoom) panel.append(riverPhotoEvidence());
  const grid = element('div', 'river-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', t("河岸地圖，上北下南"));
  for (const [cell, place] of photoMap) {
    const tile = button(`${cell} ${place}`, () => {
      state.site = cell;
      for (const item of grid.children) item.setAttribute('aria-pressed', String(item.dataset.cell === cell));
      feedback.textContent = '';
      saveShortCases();
    });
    tile.dataset.cell = cell;
    tile.setAttribute('aria-pressed', String(state.site === cell));
    grid.append(tile);
  }
  panel.append(element('h3', null, t("標出拍照的位置")));
  if (!inRoom) panel.append(riverSurveyNote());
  panel.append(grid, element('h3', null, t("比對巡查相簿")));
  if (!inRoom) panel.append(buildPhotoArchive());
  panel.append(
    shortOption(t("這張圖出自哪一筆？"), photoArchive.map(({ id, title }) => [id, title]), state.record, (value) => {
      state.record = value;
      feedback.textContent = '';
    }), button(t("核對照片來源"), () => {
      if (state.site !== 'C2') feedback.textContent = t("確認拍攝點能同時符合橋和潮位塔的方位，再選格子。");
      else if (!state.record) feedback.textContent = t("選一筆拍攝位置和畫面細節都相符的相簿紀錄。");
      else if (state.record !== 'exercise') feedback.textContent = t("比對定位、水位、橋和浮標。相同日期或相同地點，都還需要其他細節支持。");
      else shortDone(state);
    }, 'primary'), feedback);
  return panel;
}

function shortOutcome(id, inRoom = false) {
  const answers = {
    page47: page47.outcome,
    interview: [t("訪談已還原"), t("他支持調整路線，也明確反對取消夜間公車。短片把兩段接起來，剪掉中間的話和「但我不支持」。")],
    notice: [t("報到指引已更新"), t("11/14 15:30 到 B 館。場務回條核准第 2 版，B 館 16:00 才對外開放，志工要提前半小時。")],
    photo: [t("照片來源已確認"), t("拍攝點是 C2 南岸碼頭。雙拱橋、條紋潮位塔、橘色浮標和水位共同指向 08/19 的防汛演練紀錄。這張舊照無法證明今天的水位。")],
  };
  const [title, copy] = harborCases[id]?.outcome ?? answers[id];
  const panel = element('section', 'short-work short-done case-stack');
  const heading = element('h3', null, title);
  heading.id = inRoom ? 'short-room-outcome' : 'short-outcome';
  heading.tabIndex = -1;
  panel.append(heading, element('p', null, copy));
  if (id === "page47") panel.append(element("p", "short-quote", page47.lesson));
  if (Object.hasOwn(harborCases, id)) panel.append(harborDebrief(id, shortState));
  panel.append(button(t("重玩這則短篇"), () => {
    shortState[id] = { view: shortState[id].view };
    sound.select(id);
    if (shortRoomIsOpen) {
      resetShortRoom();
      saveShortCases();
      return;
    }
    renderShortCase();
    saveShortCases();
    byId('short-title').focus();
  }, 'secondary'));
  return panel;
}

byId("play-proof").addEventListener("click", () => openShortCase("page47"));
drawCaseCards();
