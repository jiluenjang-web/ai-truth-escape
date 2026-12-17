const chapters = [
  { name: t("校園調查室"), puzzle: t("追查 92% 截圖") },
  { name: t("深夜電台"), puzzle: t("找出正確的錄音，重排四段暗號"), stations: {
    tapes: t("錄音架"), 'station-log': t("值班桌"), 'radio-console': t("播音台"),
  } },
  { name: t("地下檔案庫"), puzzle: t("把暗號翻成路線，找回更正資料"), stations: {
    'archive-index': t("檔案索引"), legend: t("路線圖例"), dispatch: t("傳送台"),
  } },
  { name: t("校園新聞編輯室"), puzzle: trailText('比對截圖、追查照片來源，完成四句更正稿','Align the crop, trace the photo and verify four corrections'), stations: {
    'compare-desk': t("截圖比對台"), 'source-desk': t("證據桌"), 'news-desk': t("直播編輯台"),
  } },
];
const newsroomChapter = chapters.length - 1;
const chapterDuration = () => chapter === newsroomChapter ? 5 * 60_000 : roundMs;
const cueLabels = { wave: t("波紋"), key: t("鑰匙"), moon: t("月亮"), bell: t("鈴鐺") };
const cueOrder = ['wave', 'key', 'moon', 'bell'];
const archiveRoute = ['B2', 'B3', 'A3', 'A4', 'B4'];
const chapterFound = new Set();
const clearedChapters = new Set();
const cues = [];
const route = [];
let chapter = 0;

function campaignReset() {
  chapter = 0;
  chapterFound.clear();
  clearedChapters.clear();
  cues.length = 0;
  route.length = 0;
  resetNewsroom();
}

function chapterNext() {
  if (chapter === newsroomChapter) return newsroomHint(true, clearedChapters.has(chapter));
  if (clearedChapters.has(chapter)) return chapter === 2 ? t("更正資料已送到編輯室。從出口前往直播現場。") : t("播音完成，到出口前往檔案庫。");
  if (chapter === 1) {
    if (!chapterFound.has('tape')) return t("翻看教室留下的畫面代號和更正時間，再去錄音架。");
    if (!chapterFound.has('station-log')) return t("到值班桌看完播放規則，再到播音台。");
    return t("去播音台，按錄音開頭和值班規則排序。");
  }
  if (!chapterFound.has('archive-index')) return t("到檔案索引，用第一關的案號找起點。");
  if (!chapterFound.has('legend')) return t("到路線圖例，把第二關的暗號換成方向。");
  return t("到傳送台，從起點開始一步一步點格子。");
}

function updateChapterProgress() {
  if (!chapter) return;
  const label = t("第 {0}/{1} 關・{2}", chapter + 1, chapters.length, modeLabel());
  byId('room-guide').hidden = !assisted();
  const newsroom = chapter === newsroomChapter;
  const keys = chapter === 1 ? ['tape', 'station-log'] : ['archive-index', 'legend'];
  const count = newsroom ? Number(newsDraft.aligned) + Number(newsDraft.sourcesRead) : keys.filter((key) => chapterFound.has(key)).length;
  const cleared = clearedChapters.has(chapter);
  byId('flat-progress').textContent = cleared ? t("本關已通過") : t("關鍵線索 {0}/2", count);
  byId('room-progress').textContent = cleared ? t("本關已通過") : t("關鍵線索 {0}/2", count);
  byId('room-found').textContent = `${count}/2`;
  for (const id of ['flat-difficulty', 'room-difficulty']) byId(id).textContent = label;
  byId('room-scene-title').textContent = chapters[chapter].name;
  byId('flat-scene-title').textContent = t("{0}・清單版", chapters[chapter].name);
  byId('flat-intro').textContent = chapters[chapter].puzzle;
  byId('room-guide').replaceChildren(...Object.entries(chapters[chapter].stations).map(([id, title]) => {
    const key = id === 'tapes' ? 'tape' : id;
    const done = newsroom ? newsroomStationComplete(id, cleared)
      : id === 'radio-console' || id === 'dispatch' ? cleared : chapterFound.has(key);
    const item = element('li', null, `${done ? '✓' : '○'} ${title}`);
    item.dataset.visited = String(done);
    return item;
  }));
  byId('flat-case-note').textContent = chapters[chapter].puzzle;
  byId('flat-route').hidden = byId('room-next').hidden = !assisted();
  byId('flat-route').textContent = byId('room-next').textContent = assisted() ? chapterNext() : '';
}

function chapterNotebook() {
  const wrap = element('div', 'case-stack');
  const notes = [
    [t("教室帶出的案件資料"), t("校慶的完整畫面代號是 D09。第一則群組貼文於 16:12 出現，原貼文直到 16:45 才更正。")],
  ];
  if (chapterFound.has('tape')) notes.push([t("電台錄音"), t("登記與教室案件相符的澄清帶，開頭標記是「波紋」。")]);
  if (chapterFound.has('station-log')) notes.push([t("值班紀錄"), t("「鑰匙」要緊接第一段；「月亮」要在「鈴鐺」前面。四段各播一次。")]);
  if (clearedChapters.has(1)) notes.push([t("電台傳出的暗號"), cueOrder.map((id) => cueLabels[id]).join(listDivider)]);
  if (chapterFound.has('archive-index')) notes.push([t("檔案索引"), t("D07 從 C1 起步；D09 從 B2 起步；D12 從 D3 起步。")]);
  if (chapterFound.has('legend')) notes.push([t("地下通道圖例"), t("波紋往右、鑰匙往上、月亮往右、鈴鐺往下。每個暗號走一格。")]);
  if (clearedChapters.has(2)) notes.push([t("檔案庫傳送回條"), t("B4 回傳案號 D09 的完整畫面，並附上第 16:45 版澄清帶。編輯室已收到原件。")]);
  for (const [title, copy] of notes) {
    const card = element('article', 'room-file');
    card.append(element('h3', null, title), element('p', null, copy));
    wrap.append(card);
  }
  wrap.append(chatPhoto());
  if (chapterFound.has('station-log')) wrap.append(element('p', 'reply', relay));
  if (clearedChapters.has(2)) wrap.append(element('p', 'reply', vault));
  if (chapter === newsroomChapter) wrap.append(buildNewsSources(false));
  return wrap;
}

function chapterStation(id) {
  if (chapter === newsroomChapter) return buildNewsStation(id);
  if (id === 'tapes') return buildTapes();
  if (id === 'radio-console') return buildRadioConsole();
  if (id === 'dispatch') return buildDispatch();
  const data = {
    'station-log': [t("值班紀錄"), t("第一段以錄音帶的開頭標記為準。「鑰匙」要緊接第一段；「月亮」要在「鈴鐺」前面。四段各播一次。")],
    'archive-index': [t("傳送起點索引"), t("D07 → C1　｜　D09 → B2　｜　D12 → D3。先找對應案號，再依音訊暗號移動。")],
    legend: [t("通道路線圖例"), t("波紋往右、鑰匙往上、月亮往右、鈴鐺往下。面向格子圖，以畫面上的方向為準。")],
  }[id];
  chapterFound.add(id);
  updateProgress();
  const file = element('article', 'room-file');
  file.append(element('h3', null, data[0]), element('p', null, data[1]));
  if (id === 'station-log') file.append(element('p', 'reply', relay));
  return file;
}

function buildTapes() {
  const wrap = element('div', 'case-stack');
  const status = live();
  wrap.append(element('p', null, t("三卷錄音都只標了來源與時間。找出和教室案件的更正紀錄相符的那一卷。")));
  const correct = 'D09・16:45';
  const controls = element('div', 'case-answer-options');
  const result = element('p', 'reply');
  function showTape() {
    result.hidden = false;
    result.textContent = t("錄音帶的開頭標記是「波紋」。線索已放進線索本。");
  }
  result.hidden = true;
  for (const name of ['D07・16:45', 'D09・16:12', correct]) {
    controls.append(button(name, () => {
      if (name !== correct) {
        status.textContent = assisted() ? t("接不上原案。再查一次畫面代號，以及更正出現在幾點。") : t("這卷接不上原案。");
        return;
      }
      status.textContent = '';
      chapterFound.add('tape');
      showTape();
      updateProgress();
    }, 'question'));
  }
  if (chapterFound.has('tape')) showTape();
  wrap.append(controls, status, result);
  if (assisted()) wrap.append(hint(t("教室線索本同時有 D 編號和兩個貼文時間。這裡要的是更正版。")));
  return wrap;
}

function buildRadioConsole() {
  if (clearedChapters.has(1)) return chapterEnding();
  const wrap = element('div', 'case-stack');
  if (!chapterFound.has('tape') || !chapterFound.has('station-log')) {
    wrap.append(element('p', 'reply', assisted() ? t("先去錄音架選帶，再到值班桌讀規則。兩份線索都要找到才能播。") : t("播音台缺少兩份播放資料，暫不能啟用。")));
    return wrap;
  }
  const status = live();
  const sequence = element('p', 'reply');
  const choices = element('div', 'choices');
  for (const id of ['moon', 'bell', 'key', 'wave']) {
    const choice = button(cueLabels[id], () => { cues.push(id); saveRun(); status.textContent = ''; refresh(); });
    choice.dataset.cue = id;
    choices.append(choice);
  }
  const check = button(t("試播這個順序"), () => {
    if (cueOrder.some((id, index) => cues[index] !== id)) {
      status.textContent = t("順序不符。可以撤回後重排。");
      return;
    }
    completeChapter(t("播音完成"), wrap);
  }, 'primary');
  const undo = button(t("撤回最後一段"), () => { cues.pop(); saveRun(); status.textContent = ''; refresh(); }, 'secondary');
  function refresh() {
    sequence.textContent = cues.length ? cues.map((id) => cueLabels[id]).join(' → ') : t("尚未排入暗號");
    for (const control of choices.children) control.disabled = cues.includes(control.dataset.cue);
    check.disabled = cues.length !== 4;
    undo.disabled = !cues.length;
  }
  const actions = element('div', 'entry-actions');
  actions.append(check, undo);
  wrap.append(element('p', null, t("依播放順序點選四個暗號。每個暗號只能用一次。")), choices, sequence, actions, status);
  if (assisted()) wrap.append(hint(t("先用錄音找第一段，就能套用值班紀錄的「緊接」規則。")));
  refresh();
  return wrap;
}

function buildDispatch() {
  if (clearedChapters.has(2)) return chapterEnding();
  const wrap = element('div', 'case-stack');
  if (!chapterFound.has('archive-index') || !chapterFound.has('legend')) {
    wrap.append(element('p', 'reply', assisted() ? t("先去找檔案索引和路線圖例。前兩關的案號與暗號都在線索本。") : t("傳送台還缺起點與移動規則。")));
    return wrap;
  }
  const grid = element('div', 'dispatch-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', t("四乘四傳送地圖"));
  const status = live();
  const steps = element('p', 'reply');
  for (const row of 'ABCD') for (const col of '1234') {
    const tile = row + col;
    const control = button(tile, () => {
      const previous = route.at(-1);
      if (previous && Math.abs(previous.charCodeAt(0) - tile.charCodeAt(0)) + Math.abs(Number(previous[1]) - Number(col)) !== 1) {
        status.textContent = t("每一步只能走到上下左右相鄰的一格。");
        return;
      }
      route.push(tile);
      saveRun();
      status.textContent = '';
      refresh();
    });
    control.dataset.tile = tile;
    grid.append(control);
  }
  const check = button(t("確認路線，取回更正資料"), () => {
    if (archiveRoute.some((tile, index) => route[index] !== tile)) {
      status.textContent = t("路線不符。可以撤回重走。");
      return;
    }
    completeChapter(t("更正資料已送到編輯室"), wrap);
  }, 'primary');
  const undo = button(t("撤回最後一格"), () => { route.pop(); saveRun(); status.textContent = ''; refresh(); }, 'secondary');
  function refresh() {
    steps.textContent = route.length ? route.join(' → ') : t("先點起點，再依暗號移動四次。");
    for (const tile of grid.children) {
      tile.setAttribute('aria-pressed', String(route.includes(tile.dataset.tile)));
      tile.disabled = route.length === archiveRoute.length;
    }
    check.disabled = route.length !== archiveRoute.length;
    undo.disabled = !route.length;
  }
  const actions = element('div', 'entry-actions');
  actions.append(check, undo);
  wrap.append(element('p', null, t("點選起點，再依四個暗號各移動一格，共點五格。第一排是 A，往下依序是 B、C、D。")), grid, steps, actions, status);
  if (assisted()) wrap.append(hint(t("先用教室的 D 編號找到起點，再按電台播出的暗號順序逐步查圖例。")));
  refresh();
  return wrap;
}

function completeChapter(title, wrap) {
  clearedChapters.add(chapter);
  sound.clear();
  classroom?.openDoor();
  clearInterval(clockInterval);
  setClock(chapter === newsroomChapter ? t("全關通過") : t("本關通過"));
  updateProgress();
  const heading = element('h3', null, title);
  heading.tabIndex = -1;
  wrap.replaceChildren(heading, chapterEnding());
  heading.focus();
}

function pickHomeButton() {
  return button(trailText('回主線選關', 'Choose a chapter'), returnToLobby, 'secondary');
}

function chapterEnding() {
  const wrap = element('div', 'case-stack');
  if (chapter === 1) {
    wrap.append(element('p', null, t("播音台送出了四段暗號：{0}。檔案庫的傳送台會用到它們。", cueOrder.map((id) => cueLabels[id]).join(listDivider))),
      element('p', 'reply', relay), button(t("前往地下檔案庫"), nextChapter, 'primary'));
  } else if (chapter === 2) {
    wrap.append(element('p', null, t("傳送台找回了 D09 原圖和澄清錄音。校園新聞即將直播，你要用這些資料核對更正稿。")),
      element('p', 'reply', vault), button(t("前往校園新聞編輯室"), nextChapter, 'primary'));
  } else {
    wrap.append(buildBroadcastEnding());
    if (pickedChapter === null) {
      wrap.append(button(t("從第一關再玩一次"), restart, 'primary'), button(t("回首頁換難度"), chooseDifficulty, 'secondary'));
    }
  }
  if (pickedChapter !== null) wrap.append(pickHomeButton());
  return wrap;
}

function nextChapter() {
  const ready = chapter === 0 ? finished : clearedChapters.has(chapter);
  if (!ready || chapter >= newsroomChapter) return;
  if (pickedChapter !== null) {
    openPickedChapter(chapter + 1, difficulty, roomActive);
    return;
  }
  clearInterval(clockInterval);
  clearTimeout(revealTimer);
  revealTimer = null;
  deadline = null;
  resumedMs = null;
  chapter++;
  sound.campaign(chapter);
  classroom?.setChapter(chapter);
  setClock(chapter === newsroomChapter ? t("直播倒數") : t("調查計時"), chapter === newsroomChapter ? '05:00' : '15:00');
  startClock();
  if (roomActive) {
    closeDialog();
    classroom.pause(false);
    byId('room-stage').focus({ preventScroll: true });
  } else {
    paintFlat();
    byId('investigation-title').focus();
  }
}

function showChapterStation(id) {
  if (id === 'door') {
    showDialog(chapters[chapter].name, t("出口"), clearedChapters.has(chapter) ? chapterEnding()
      : element('p', null, t("出口還沒開。完成這一關的操作台謎題後，再回來。")));
    return;
  }
  showDialog(t("第 {0}/{1} 關", chapter + 1, chapters.length), chapters[chapter].stations[id], chapterStation(id),
    button(t("翻看線索本"), showNotebook, 'secondary'));
}

function paintChapterFlat() {
  byId('flat-stations').replaceChildren(...Object.entries(chapters[chapter].stations).map(([id, name]) => {
    const card = element('section', 'room-file case-stack');
    const content = element('div', 'case-stack');
    card.append(element('h3', null, name),
      button(t("查看{0}", name), () => content.replaceChildren(chapterStation(id)), 'secondary'), content);
    return card;
  }));
}
