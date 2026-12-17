const byId = (id) => document.getElementById(id);
const found = new Set();
const visited = new Set();
const links = new Map(deductions.map(({ id }) => [id, { choice: null, files: new Set(), solved: false }]));
const ordered = [];
let classroom;
let roomActive = false;
let roomLoading = false;
let roomFailed = false;
let interactionPending = false;
let nearby = null;
let revealTimer = null;
let deadline = null;
let clockInterval = null;
let finished = false;
let activeDeduction = null;
let runActive = false;
let resumedMs = null;
let difficulty = document.querySelector('input[name="difficulty"]:checked').value;

const assisted = () => difficulty === 'normal';
const modeLabel = () => assisted() ? t("普通模式") : t("困難模式");

function element(tag, className, copy) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (copy) node.textContent = copy;
  return node;
}

function button(copy, action, className = 'chip') {
  const node = element('button', className, copy);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function live(className = 'case-feedback') {
  const node = element('p', className);
  node.setAttribute('role', 'status');
  return node;
}

function hint(copy, label = t("卡住了？看提示")) {
  const container = element('details', 'practice');
  container.append(element('summary', null, label), element('p', null, copy));
  return container;
}

function currentProgressHint() {
  const pending = deductions.find((entry) => entry.id === activeDeduction && !links.get(entry.id).solved)
    ?? deductions.find(({ id }) => !links.get(id).solved);
  return selectProgressHint({ chapter, guided: assisted(), found, finished, chapterFound,
    cleared: clearedChapters.has(chapter), pending, ordered, cues, route });
}

function toggleProgressHint(surface, visible) {
  const panel = byId(`${surface}-progress-hint`);
  const control = byId(`${surface}-hint-button`);
  const open = visible ?? panel.hidden;
  panel.hidden = !open;
  const text = open ? currentProgressHint() : '';
  if (panel.textContent !== text) panel.textContent = text;
  control.setAttribute('aria-expanded', String(open));
}

function refreshProgressHints() {
  for (const surface of ['flat', 'dialog']) {
    const panel = byId(`${surface}-progress-hint`);
    if (!panel.hidden) toggleProgressHint(surface, true);
  }
}

function setClock(label, time) {
  for (const id of ['clock-label', 'room-clock-label']) byId(id).textContent = label;
  if (time) for (const id of ['timer', 'room-timer']) byId(id).textContent = time;
}

function startClock() {
  if (deadline !== null || (!chapter && finished) || clearedChapters.has(chapter)) return;
  deadline = Date.now() + (resumedMs ?? chapterDuration());
  resumedMs = null;
  updateProgress();
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    sound.clock(seconds);
    const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    setClock(seconds ? chapter === newsroomChapter ? t("直播倒數") : t("調查計時")
      : chapter === newsroomChapter ? t("直播延後，請完成查證") : t("時間到，還能繼續玩"), time);
    if (!seconds) clearInterval(clockInterval);
  };
  clockInterval = setInterval(tick, 250);
  tick();
}

function solvedCount() {
  return [...links.values()].filter((entry) => entry.solved).length;
}

function updateProgress(persist = true) {
  refreshProgressHints();
  if (chapter) {
    updateChapterProgress();
    if (persist) saveRun();
    return;
  }
  byId('room-scene-title').textContent = t("校園調查室");
  byId('flat-scene-title').textContent = t("{0}・清單版", chapters[0].name);
  byId('flat-intro').textContent = t("到各處找資料，再用推理板把證據串起來。");
  const total = Object.keys(caseFiles).length;
  const count = solvedCount();
  const progress = t("資料 {0}/{1}・推理 {2}/{3}", found.size, total, count, deductions.length);
  byId('flat-progress').textContent = progress;
  byId('room-found').textContent = `${found.size}/${total}`;
  byId('room-progress').textContent = t("已證明 {0} / {1} 項推理", count, deductions.length);
  byId('flat-case-note').textContent = finished ? t("案件已結案，可以重看傳播過程。") : t("選出結論，再從找到的資料裡挑三份證明它。");
  for (const id of ['flat-difficulty', 'room-difficulty']) byId(id).textContent = t("第 1/{0} 關・{1}", chapters.length, modeLabel());
  byId('difficulty-picker').hidden = runActive;
  byId('room-guide').hidden = !assisted();
  byId('room-guide').replaceChildren(...Object.entries(locations).map(([id, location]) => {
    const collected = location.files.filter((code) => found.has(code)).length;
    const complete = collected === location.files.length;
    const item = element('li', null, `${complete ? '✓' : '○'} ${location.name} ${collected}/${location.files.length}`);
    item.dataset.visited = String(complete);
    return item;
  }));
  let message;
  if (finished) message = t("已結案，可以到門口重看");
  else if (count === deductions.length) message = t("到門口排出傳播順序");
  else if (!visited.has('projector')) message = t("先看正前方的投影幕");
  else if (!found.has('F')) message = t("切到完整投影畫面找匯出紀錄");
  else if (!visited.has('lectern')) message = t("去講台找會議和正式發文的時間");
  else if (!visited.has('board')) message = t("去佈告欄比對群組圖卡和原始問卷");
  else if (!visited.has('locker')) message = t("到後排置物櫃找抽屜的編號規則");
  else if (!found.has('H')) message = t("用主機和抽屜標籤找出交接紀錄");
  else message = t("打開線索本，把資料串起來");
  byId('room-next').hidden = byId('flat-route').hidden = !assisted();
  for (const id of ['room-next', 'flat-route']) byId(id).textContent = assisted() ? message : '';
  if (nearby === 'door') byId('room-interact').textContent = finished ? t("門口看結案") : t("門口排時間線");
  if (persist) saveRun();
}

function collect(...codes) {
  const before = found.size;
  codes.forEach((code) => found.add(code));
  updateProgress();
  if (!roomActive && found.size !== before && !byId('flat-board').hidden) showFlatBoard(false);
}

function buildComparison(onFull) {
  const figure = element('figure', 'comparison');
  const caption = element('figcaption');
  const display = element('div', 'comparison-display');
  const announcement = live('sr-only');
  const controls = element('div', 'comparison-controls');
  const cropped = button(t("看轉傳截圖"), () => show(false));
  const full = button(t("看完整畫面"), () => {
    show(true);
    onFull?.();
  });
  const show = (showFull) => {
    caption.textContent = showFull ? t("未裁切的原圖 · 投影主機畫面") : t("學生群組 · 轉傳截圖");
    display.replaceChildren(showFull ? originalProjection() : groupScreenshot());
    cropped.setAttribute('aria-pressed', String(!showFull));
    full.setAttribute('aria-pressed', String(showFull));
    announcement.textContent = showFull
      ? t("已切到原圖。數字上面寫著裝置連線率，角標是 D09。")
      : t("已切到群組截圖。只剩 92% 和切掉一部分的角標。");
  };
  controls.append(cropped, full);
  figure.append(caption, controls, display, announcement);
  show(false);
  return figure;
}

function projectionPicture(view, description) {
  const source = getProjectionImages()[view];
  const image = element('canvas', 'projection-image');
  image.width = source.width;
  image.height = source.height;
  image.getContext('2d').drawImage(source, 0, 0);
  image.setAttribute('role', 'img');
  image.setAttribute('aria-label', description);
  return image;
}

function groupScreenshot() {
  const chat = element('div', 'projection-chat');
  const stamp = element('div', 'projection-chat-stamp');
  const avatar = element('span', 'projection-avatar', t("同"));
  avatar.setAttribute('aria-hidden', 'true');
  stamp.append(avatar, element('strong', null, t("群組同學")), element('time', null, '16:12'));
  const bubble = element('div', 'projection-bubble');
  bubble.append(element('p', null, t("這是我們班的專心程度，聽說下學期還會算成績。")),
    projectionPicture('crop', t("裁切的群組截圖，只看得到 92% 和不完整的角標，數字的欄名被裁掉了。")),
    element('small', null, 'desk-92.png'));
  chat.append(stamp, bubble);
  return chat;
}

function originalProjection() {
  const original = element('div', 'projection-original');
  const screen = element('div', 'projection-screen');
  const outline = element('span', 'projection-crop');
  outline.setAttribute('aria-hidden', 'true');
  const { x, y, width, height } = projectionCrop;
  outline.style.left = `${100 * x / projectionSize.width}%`;
  outline.style.top = `${100 * y / projectionSize.height}%`;
  outline.style.width = `${100 * width / projectionSize.width}%`;
  outline.style.height = `${100 * height / projectionSize.height}%`;
  screen.append(projectionPicture('full', t("校慶設備展示原圖。92% 上方的欄名是裝置連線率，角標為 D09，另有等待連線和設備故障的數字。")));
  original.append(screen);
  if (assisted()) {
    screen.append(outline);
    original.append(element('p', 'projection-key', t("虛線框是群組截圖的範圍。")));
  }
  return original;
}

function buildFile(code, { collapsed = false, onFull } = {}) {
  const file = caseFiles[code];
  const title = t("資料 {0} · {1}", code, file.title);
  const card = element(collapsed ? 'details' : 'article', collapsed ? 'source case-file' : 'room-file case-file');
  card.append(element(collapsed ? 'summary' : 'h3', null, title),
    element('p', 'source-date', file.time), ...file.lines.map((line) => element('p', null, line)));
  if (code === 'C') card.append(chatPhoto());
  if (code === 'E') card.append(buildComparison(onFull));
  return card;
}

function buildInterview(witness, questionsForMode) {
  const interview = element('details', 'room-file case-interview');
  const reply = element('p', 'reply', t("點一個問題，就能看到回答。"));
  reply.setAttribute('aria-live', 'polite');
  const questions = element('div', 'questions');
  for (const [question, answer] of questionsForMode) {
    questions.append(button(question, () => { reply.textContent = answer; }, 'question'));
  }
  interview.append(element('summary', null, t("問{0}", witness.name)), questions, reply);
  return interview;
}

function buildDrawer() {
  const box = element('section', 'case-lock room-file');
  const status = live();
  box.append(element('h3', null, t("鎖住的交接紀錄")),
    element('p', null, assisted() ? t("用主機記錄的資料類別和尾碼，對照資料 G 的抽屜標籤。選出正確的兩位數。") : t("找出交接紀錄所在的抽屜，輸入兩位數。")));
  const tryDrawer = (code) => {
    if (!found.has('F')) {
      status.textContent = assisted() ? t("先去投影幕看完整畫面，找到投影主機的匯出記錄。") : t("還缺一份交接資料，暫時不能開這個抽屜。");
    } else if (code !== '27') {
      status.textContent = assisted() ? t("這個抽屜沒有交接紀錄。再查一次第一位和第二位分別代表什麼。") : t("這個抽屜沒有交接紀錄。");
    } else {
      collect('H');
      const file = buildFile('H');
      file.tabIndex = -1;
      box.replaceChildren(element('h3', null, t("抽屜打開了")), file);
      file.focus();
    }
  };
  if (assisted()) {
    const choices = element('div', 'choices');
    for (const code of ['17', '21', '27', '41']) {
      choices.append(button(code, () => tryDrawer(code)));
    }
    box.append(choices, status,
      hint(t("從主機紀錄抄下資料類別和尾碼。到資料 G 找類別對應的數字，放第一位，尾碼放第二位。")));
  } else {
    const form = element('form', 'drawer-entry');
    const input = element('input');
    input.inputMode = 'numeric';
    input.maxLength = 2;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', t("抽屜號碼"));
    input.placeholder = t("兩位數");
    const open = element('button', 'chip', t("打開抽屜"));
    open.type = 'submit';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const code = input.value.normalize('NFKC').trim();
      if (!/^\d{2}$/.test(code)) status.textContent = t("請輸入兩位數的抽屜號碼。");
      else tryDrawer(code);
    });
    form.append(input, open);
    box.append(form, status);
  }
  return box;
}

function explore(id) {
  visited.add(id);
  const location = locations[id];
  const files = element('div', 'case-stack');
  const extra = element('div', 'case-stack');
  const options = id === 'projector' ? { onFull() {
    if (extra.childElementCount) return;
    collect('F');
    extra.append(element('p', 'case-tag', t("找到主機匯出紀錄")), buildFile('F'));
  } } : {};
  collect(...location.files.filter((code) => code !== 'F' && code !== 'H'));
  for (const code of location.files.filter((code) => found.has(code))) files.append(buildFile(code, options));
  if (id === 'projector' && !found.has('F')) files.append(extra);
  if (id === 'locker' && !found.has('H')) files.append(buildDrawer());
  if (location.witness) files.append(buildInterview(location.witness, assisted() ? location.witness.questions : independentInterviews[id]));
  return [element('p', null, assisted() ? location.intro : independentIntros[id]), files];
}

function archive() {
  const list = element('div', 'case-stack case-archive');
  if (!found.size) {
    list.append(element('p', null, assisted() ? t("還沒找到資料。可以先去投影幕或講台看看。") : t("還沒找到資料。到教室各處調查後，會收在這裡。")));
    return list;
  }
  list.append(...Object.keys(caseFiles).filter((code) => found.has(code)).map((code) => buildFile(code, { collapsed: true })));
  return list;
}

function buildDeduction(question) {
  const state = links.get(question.id);
  const card = element('article', 'case-choice');
  const status = live();
  const reasoning = element('div', 'case-stack');
  const title = element('h3', null, question.title);
  card.append(title, reasoning);
  const paint = () => {
    card.dataset.solved = String(state.solved);
    if (state.solved) {
      reasoning.replaceChildren(element('p', 'case-tag', t("✓ 證據串起來了")));
      if (assisted()) reasoning.append(element('p', null, question.reason));
      return;
    }
    const conclusions = element('div', 'case-answer-options');
    const selected = element('div', 'choices case-evidence-options');
    const picked = element('p', 'case-picker-label');
    const check = button(t("檢查推理"), () => {
      const matches = question.files.filter((code) => state.files.has(code)).length;
      const correct = state.choice === question.answer;
      if (correct && matches === question.files.length) {
        state.solved = true;
        updateProgress();
        paint();
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      } else if (!assisted()) {
        status.textContent = t("這組推理還不能成立。再核對結論和你選的資料。");
      } else if (!correct) {
        status.textContent = t("結論還不對。再看一次傳言和原始資料各怎麼說。");
      } else {
        status.textContent = t("結論對了，選中的資料有 {0} / 3 份符合。可以打開下方提示，找還缺的那一環。", matches);
      }
    }, 'primary');
    const refresh = () => {
      check.disabled = state.choice === null || state.files.size !== question.files.length;
      picked.textContent = t("選三份能一起證明結論的資料（{0}/3）", state.files.size);
    };
    for (const [index, option] of question.choices.entries()) {
      const control = button(option, () => {
        activeDeduction = question.id;
        state.choice = index;
        saveRun();
        refreshProgressHints();
        for (const sibling of conclusions.children) sibling.setAttribute('aria-pressed', String(sibling === control));
        status.textContent = '';
        refresh();
      }, 'question');
      control.setAttribute('aria-pressed', String(state.choice === index));
      conclusions.append(control);
    }
    for (const code of Object.keys(caseFiles).filter((entry) => found.has(entry))) {
      const control = button(`${code} · ${caseFiles[code].title}`, () => {
        activeDeduction = question.id;
        if (state.files.has(code)) state.files.delete(code);
        else if (state.files.size < question.files.length) state.files.add(code);
        else {
          status.textContent = t("已經選了三份。先點一下已選的資料取消，再換另一份。");
          return;
        }
        control.setAttribute('aria-pressed', String(state.files.has(code)));
        saveRun();
        refreshProgressHints();
        status.textContent = '';
        refresh();
      });
      control.setAttribute('aria-pressed', String(state.files.has(code)));
      selected.append(control);
    }
    refresh();
    reasoning.replaceChildren(conclusions, picked, selected, check, status);
    if (assisted()) reasoning.append(hint(question.hint, t("提示一：要比對什麼？")), hint(evidenceHints[question.id], t("提示二：去哪些地方找？")));
  };
  paint();
  return card;
}

function buildBoard(openArchive = false) {
  const wrap = element('div', 'case-stack');
  const refs = element('details', 'room-file case-refs');
  refs.open = openArchive;
  refs.append(element('summary', null, t("翻看已找到的資料（{0}/8）", found.size)), archive());
  wrap.append(refs);
  if (found.size < 3) {
    wrap.append(element('p', 'reply', t("每項推理至少需要三份資料。再到其他地方找一些線索，就能開始拼。")));
  } else {
    wrap.append(element('p', null, t("每題先選一個結論，再選三份能一起證明它的資料。同一份資料可以用在不同題。")),
      ...deductions.map(buildDeduction));
  }
  return wrap;
}

function showDialog(tag, title, ...content) {
  if (!roomActive) return;
  classroom.pause(true);
  toggleProgressHint('dialog', false);
  byId('dialog-hint-button').hidden = false;
  byId('room-dialog-tag').textContent = tag;
  byId('room-dialog-title').textContent = title;
  byId('room-dialog-body').replaceChildren(...content);
  const dialog = byId('room-dialog');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  byId('room-dialog-title').focus({ preventScroll: true });
}

function closeDialog() {
  const dialog = byId('room-dialog');
  if (dialog.open) dialog.close();
}

function showStation(id) {
  if (chapter) {
    showChapterStation(id);
    return;
  }
  if (id === 'door') {
    showDoor();
    return;
  }
  if (id === 'blackboard') {
    const content = [element('p', null, t("先找原始資料，再和貼文比一比。"))];
    if (assisted()) content.push(element('p', null, t("同一張圖找檔名，同一份問卷找題目，同一則通知找發布時間。")),
      element('p', 'reply', t("如果卡在置物櫃，別只看抽屜。投影主機也留了交接資料。")));
    showDialog(t("教室黑板"), t("查證提醒"), ...content);
    return;
  }
  showDialog(t("現場找到的資料"), locations[id].name, ...explore(id),
    button(t("打開線索本做推理"), showNotebook, 'secondary'));
}

function openStation(id, aim) {
  if (!id || !roomActive || interactionPending || byId('room-dialog').open || revealTimer !== null) return;
  const first = locations[id]?.files[0];
  const paper = first && id !== 'projector' || ['tapes', 'station-log', 'archive-index'].includes(id);
  sound.fx(['locker','archive-index'].includes(id) ? id : paper ? 'paper' : 'keys');
  interactionPending = classroom.animateInteraction(id, paper ? 'take' : 'tap', {
    title: chapter ? chapters[chapter].stations[id] ?? '' : first ? caseFiles[first].title : '',
    folder: id === 'locker' || id === 'archive-index',
  }, aim, () => {
    interactionPending = false;
    if (roomActive) showStation(id);
  });
}

function showNotebook() {
  if (interactionPending || revealTimer !== null) return;
  showDialog(chapter ? t("跨關線索") : t("找資料、證明結論"), t("線索本"), chapter ? chapterNotebook() : buildBoard());
}

function buildEnding() {
  const wrap = element('div', 'case-stack');
  const events = element('ol', 'case-timeline');
  for (const id of timelineAnswer) {
    const event = timeline.find((entry) => entry.id === id);
    const row = element('li');
    row.append(element('time', null, event.time), element('span', null, event.title), element('small', null, t("資料 {0}", event.file)));
    events.append(row);
  }
  const actions = element('div', 'entry-actions');
  actions.append(button(t("前往深夜電台"), nextChapter, 'primary'),
    pickedChapter === null ? button(t("回首頁換難度"), chooseDifficulty, 'secondary') : pickHomeButton());
  wrap.append(element('p', 'case-tag', t("{0}・第一關完成", modeLabel())),
    element('p', null, t("原本只是兩間教室自願試用投影設備。轉傳者拿裁掉欄名的展示圖和志工問卷，拼成「全校要用 AI 打分」的說法。正式通知晚一步出現，原貼文更正後，舊圖仍留在其他群組。")),
    events, chatPhoto(), element('p', 'reply', trailText('裁圖的來源查到了，但誰拍了第二張照片？帶著附件編號去電台查收件簿。','The crop is explained. Who took the second photo? Check the attachment ID against the radio intake log.')), actions);
  return wrap;
}

function finishCase() {
  finished = true;
  sound.clear();
  clearInterval(clockInterval);
  setClock(t("已結案"));
  updateProgress();
  classroom?.openDoor();
  if (!roomActive) {
    showFlatEnding();
    return;
  }
  classroom.faceDoor();
  closeDialog();
  revealTimer = setTimeout(() => {
    revealTimer = null;
    showDoor();
  }, 900);
}

function buildTimeline() {
  const wrap = element('div', 'case-stack');
  const chosen = element('ol', 'case-timeline');
  const choices = element('div', 'case-answer-options');
  const status = live();
  const check = button(t("確認順序，打開教室門"), () => {
    const mismatch = timelineAnswer.findIndex((id, index) => ordered[index] !== id);
    if (mismatch === -1) finishCase();
    else if (assisted()) status.textContent = mismatch > 0
      ? t("前 {0} 項排對了。從第 {1} 項開始再核對時間。", mismatch, mismatch + 1)
      : t("第一項還不對。找找哪一份資料記下最早的時間。");
    else status.textContent = t("時間順序還不對。可以撤回，再排一次。");
  }, 'primary');
  const clear = button(t("撤回最後一項"), () => {
    ordered.pop();
    saveRun();
    status.textContent = '';
    refresh();
    choices.querySelector('button:not(:disabled)')?.focus();
  }, 'secondary');
  const refs = element('details', 'room-file case-refs');
  refs.append(element('summary', null, t("翻看原始資料")), archive());
  for (const event of timeline) {
    const add = button(event.title, () => {
      if (ordered.includes(event.id)) return;
      ordered.push(event.id);
      saveRun();
      status.textContent = '';
      refresh();
      (choices.querySelector('button:not(:disabled)') ?? check).focus();
    }, 'question');
    add.dataset.event = event.id;
    choices.append(add);
  }
  function refresh() {
    chosen.replaceChildren(...ordered.map((id) => element('li', null, timeline.find((entry) => entry.id === id).title)));
    chosen.hidden = ordered.length === 0;
    for (const control of choices.children) control.disabled = ordered.includes(control.dataset.event);
    clear.disabled = !ordered.length;
    check.disabled = ordered.length !== timelineAnswer.length;
  }
  const actions = element('div', 'entry-actions');
  actions.append(check, clear);
  const sequenceTitle = element('h3', null, t("你排的順序"));
  chosen.setAttribute('aria-label', t("已排入順序的事件"));
  wrap.append(element('p', null, t("依「最早到最晚」點選四個事件。前面四項推理都完成了，現在確認整件事是怎麼傳開的。")),
    refs);
  if (assisted()) wrap.append(hint(t("主機匯出記錄、第一次貼文、正式發文和轉傳修改紀錄各有時間。注意會議時間和正式發文時間不同。")));
  wrap.append(choices, sequenceTitle, chosen, actions, status);
  refresh();
  return wrap;
}

function showDoor() {
  if (finished) showDialog(t("四項推理與時間線皆正確"), t("教室門開了"), buildEnding());
  else if (solvedCount() === deductions.length) showDialog(t("最後一步"), t("排出傳播順序"), buildTimeline());
  else showDialog(t("門還鎖著"), t("先證明四項推理"),
    element('p', null, t("已完成 {0} / {1} 項推理。打開線索本，把不同地方找到的資料串起來。", solvedCount(), deductions.length)),
    button(t("打開線索本"), showNotebook, 'secondary'));
}

function paintFlat() {
  toggleProgressHint('flat', false);
  byId('flat-board').hidden = true;
  byId('flat-ending').hidden = true;
  if (chapter) {
    paintChapterFlat();
    return;
  }
  const stations = byId('flat-stations');
  stations.replaceChildren(...Object.entries(locations).map(([id, location]) => {
    const card = element('section', 'room-file case-stack');
    const content = element('div', 'case-stack');
    const inspect = button(t("查看{0}", location.name), () => {
      content.replaceChildren(...explore(id), button(t("更新並打開推理板"), showFlatBoard, 'secondary'));
      content.querySelector('p').tabIndex = -1;
      content.querySelector('p').focus({ preventScroll: true });
    }, 'secondary');
    card.append(element('h3', null, location.name), inspect, content);
    return card;
  }));
  byId('flat-board').hidden = true;
  byId('flat-ending').hidden = true;
}

function showFlatBoard(focus = true) {
  const wrap = byId('flat-board');
  const title = element('h2', null, chapter ? t("跨關線索本") : t("用資料證明你的推理"));
  title.tabIndex = -1;
  wrap.replaceChildren(title, chapter ? chapterNotebook() : buildBoard(), button(t("查看出口"), showFlatEnding, 'secondary'));
  wrap.hidden = false;
  if (focus !== false) title.focus();
}

function showFlatEnding() {
  const wrap = byId('flat-ending');
  const count = solvedCount();
  const title = element('h2', null, chapter ? t("出口") : finished ? t("教室門開了") : count === deductions.length ? t("排出傳播順序") : t("先證明四項推理"));
  title.tabIndex = -1;
  if (chapter) {
    wrap.replaceChildren(title, clearedChapters.has(chapter) ? chapterEnding() : element('p', null, t("出口還沒開。先完成這一關的操作台謎題。")));
    wrap.hidden = false;
    title.focus();
    return;
  }
  const contents = finished ? buildEnding() : count === deductions.length ? buildTimeline()
    : element('p', null, t("已完成 {0} / {1} 項推理。全部完成後，就能排傳播順序。", count, deductions.length));
  wrap.replaceChildren(title, contents);
  if (!finished && count !== deductions.length) wrap.append(button(t("打開推理板"), showFlatBoard, 'secondary'));
  wrap.hidden = false;
  title.focus();
}

function resetCase() {
  clearInterval(clockInterval);
  clearTimeout(revealTimer);
  revealTimer = null;
  deadline = null;
  resumedMs = null;
  runActive = false;
  interactionPending = false;
  found.clear();
  visited.clear();
  ordered.length = 0;
  for (const state of links.values()) {
    state.choice = null;
    state.files.clear();
    state.solved = false;
  }
  finished = false;
  activeDeduction = null;
  toggleProgressHint('flat', false);
  toggleProgressHint('dialog', false);
  campaignReset();
  setClock(t("調查計時"), '15:00');
  updateProgress();
  classroom?.setChapter(0);
}

function restart() {
  resetCase();
  beginRunView();
  if (roomActive) closeDialog();
  else {
    paintFlat();
    byId('investigation-title').focus();
  }
}

function returnToLobby() {
  sound.select('lobby');
  saveRun();
  const previousPick = pickedChapter;
  pickedChapter = null;
  if (previousPick !== null) {
    difficulty = storyDifficulty;
    for (const input of document.querySelectorAll('input[name="difficulty"]')) input.checked = input.value === difficulty;
  }
  roomActive = false;
  closeDialog();
  classroom?.stop();
  byId('room').hidden = true;
  byId('investigation').hidden = true;
  document.body.classList.remove('in-room');
  document.body.classList.remove('playing-campaign');
  byId('lobby').hidden = false;
  resetCase();
  showSaveMenu();
  if (previousPick === null) byId('case-title').focus();
  else {
    byId('pick-chapter-' + previousPick).focus({preventScroll:true});
    byId('chapter-picker').scrollIntoView({block:'start'});
  }
}

function chooseDifficulty() {
  returnToLobby();
  showNewGame();
}

function showNewGame() {
  const setup = byId('new-run');
  const open = setup.hidden;
  setup.hidden = !open;
  byId('show-new-run').setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('input[name="difficulty"]:checked').focus();
}

let storyDifficulty = difficulty;
const pickLevel = byId('pick-level');
const pickActions = [
  trailText('查出兩個 92% 的來源', 'Trace the two 92% figures'),
  trailText('找出澄清錄音，重排暗號', 'Find the recording and reorder the code'),
  trailText('沿著暗號找回原始檔案', 'Follow the code to the original files'),
  trailText('核對照片來源，直播更正', 'Verify the photo and broadcast a correction'),
];
byId('chapter-heading').textContent = trailText('主線選關', 'Choose a chapter');
byId('chapter-note').textContent = trailText('點選直接進入 3D，各關獨立存檔，不影響主線進度。', 'Jump into 3D. Each chapter saves separately from the story.');
pickLevel.setAttribute('aria-label', trailText('選關難度', 'Chapter difficulty'));
pickLevel.options[0].textContent = t('普通');
pickLevel.options[1].textContent = t('困難');

function pickedSave(index, level) {
  const data = readSavedGame(chapterKey(index, level));
  return data?.chapter === index && data.difficulty === level ? data : null;
}

function pickComplete(index, data) {
  return index === 0 ? data?.finished : Array.isArray(data?.cleared) && data.cleared.includes(index);
}

function drawChapterCards() {
  byId('chapter-cards').replaceChildren(...chapters.map(({name}, index) => {
    const saved = pickedSave(index, pickLevel.value);
    const card = button('', () => openPickedChapter(index, pickLevel.value), 'lobby-case');
    card.id = 'pick-chapter-' + index;
    const number = element('span', 'case-symbol', String(index + 1).padStart(2, '0'));
    number.setAttribute('aria-hidden', 'true');
    const copy = element('span', 'case-card-copy');
    const status = pickComplete(index, saved) ? trailText(' · 已通關，重玩',' · Replay')
      : saved ? trailText(' · 可續玩',' · Resume') : '';
    copy.append(element('span', 'case-card-place', trailText('第 ' + (index+1) + ' 關', 'Chapter ' + (index+1)) + ' · 3D' + status),
      element('strong', null, name), element('span', 'case-card-type', pickActions[index]));
    card.append(number, copy);
    return card;
  }));
}
pickLevel.addEventListener('change', drawChapterCards);

async function openPickedChapter(index, level, use3D = true, switchingLanguage = false) {
  if (roomLoading) return;
  if (runActive) saveRun();
  if (pickedChapter === null) storyDifficulty = difficulty;
  closeDialog();
  classroom?.stop();
  roomActive = false;
  resetCase();
  pickedChapter = index;
  pickLevel.value = difficulty = level === 'hard' ? 'hard' : 'normal';
  const saved = pickedSave(index, difficulty);
  const resume = saved && (switchingLanguage || !pickComplete(index, saved));
  // Supply the earlier chapters' notebook entries without solving this room.
  const prior = {
    chapter: index, difficulty,
    finished: index > 0,
    cleared: index === 3 ? [1, 2] : index === 2 ? [1] : [],
    chapterFound: index === 3 ? ['tape','station-log','archive-index','legend']
      : index === 2 ? ['tape','station-log'] : [],
  };
  restoreRun(resume ? saved : prior);
  runActive = true;
  updateProgress(false);
  byId('new-run').hidden = true;
  byId('show-new-run').setAttribute('aria-expanded', 'false');
  byId('room-status').textContent = '';
  if (use3D ?? (saved?.view !== 'flat')) {
    byId('lobby').inert = true;
    try { await enterClassroom(); }
    finally { byId('lobby').inert = false; }
  } else openFlat();
}

function showSaveMenu() {
  drawChapterCards();
  const saved = readSavedGame();
  byId('resume-run').hidden = !saved;
  byId('saved-run-summary').hidden = !saved;
  byId('new-run').hidden = true;
  byId('overwrite-note').hidden = !saved;
  const start = byId('show-new-run');
  start.setAttribute('aria-expanded', 'false');
  start.textContent = saved ? t("開新一輪") : t("開始主線");
  start.className = saved ? 'secondary' : 'primary';
  if (!saved) return;
  const ending = Array.isArray(saved.cleared) && saved.cleared.includes(newsroomChapter) ? t("・四關全通過") : '';
  const level = saved.difficulty === 'hard' ? t("困難模式") : t("普通模式");
  byId('saved-run-summary').textContent = t("上次玩到第 {0} 關・{1}・{2}{3}", saved.chapter + 1, chapters[saved.chapter].name, level, ending);
}

function beginRunView() {
  sound.campaign(chapter, chapter ? clearedChapters.has(chapter) : finished);
  const newRun = !runActive;
  runActive = true;
  byId('lobby').hidden = true;
  document.body.classList.add('playing-campaign');
  startClock();
  saveRun(newRun);
}

async function resumeSavedRun() {
  if (runActive || roomLoading) return;
  const saved = readSavedGame();
  if (!saved) {
    showSaveMenu();
    return;
  }
  restoreRun(saved);
  runActive = true;
  updateProgress(false);
  if (saved.view === '3d') await enterClassroom();
  else openFlat();
  const cleared = chapter ? clearedChapters.has(chapter) : finished;
  if (!cleared) return;
  setClock(chapter === newsroomChapter ? t("全關通過") : t("本關通過"));
  if (roomActive) showStation('door');
  else showFlatEnding();
}

function openFlat() {
  clearTimeout(revealTimer);
  revealTimer = null;
  roomActive = false;
  interactionPending = false;
  closeDialog();
  classroom?.stop();
  byId('room').hidden = true;
  document.body.classList.remove('in-room');
  byId('investigation').hidden = false;
  paintFlat();
  beginRunView();
  byId('investigation-title').focus();
}

function roomFallback() {
  roomFailed = true;
  byId('return-room').textContent = inEnglish ? 'Retry 3D' : '重試 3D';
  byId('room-status').textContent = t("3D 教室暫時無法載入。");
  byId('flat-status').textContent = t("3D 教室暫時打不開，可以在這裡繼續玩。");
  openFlat();
}

async function enterClassroom() {
  if (roomLoading) return;
  if (classroom?.contextLost()) {
    byId('flat-status').textContent = byId('room-status').textContent = inEnglish
      ? 'Graphics are recovering. Try again shortly.' : '正在恢復畫面，請稍後再試。';
    if (!runActive) openFlat();
    return;
  }
  if (!classroom) {
    roomLoading = true;
    const enter = byId('enter-room');
    const flat = byId('start');
    const back = byId('return-room');
    enter.disabled = flat.disabled = back.disabled = true;
    byId('difficulty-picker').disabled = true;
    byId('room-status').textContent = t("載入 3D 教室中…");
    try {
      const { createClassroom } = await import(roomFailed ? './classroom.js?v=retry-' + Date.now() : './classroom.js?v=story4');
      classroom = createClassroom({
        stage: byId('room-stage'),
        markers: byId('room-markers'),
        joystick: byId('room-joystick'),
        onTarget(id, title) {
          nearby = id;
          const control = byId('room-interact');
          control.hidden = id === null;
          control.textContent = id === 'door' ? (chapter ? t("查看出口") : finished ? t("門口看結案") : t("門口排時間線")) :
            ['lectern', 'board', 'locker'].includes(id) ? t("拿起{0}的資料", title) : id ? t("查看{0}", title) : t("查看");
        },
        onInteract: openStation,
        onFailure() {
          if (roomActive) roomFallback();
        },
      });
      if (chapter) classroom.setChapter(chapter);
      if (chapter ? clearedChapters.has(chapter) : finished) classroom.openDoor();
    } catch (error) {
      console.warn('3D classroom unavailable', error);
      roomFallback();
      return;
    } finally {
      roomLoading = false;
      flat.disabled = back.disabled = false;
      byId('difficulty-picker').disabled = false;
      enter.disabled = false;
    }
    byId('room-status').textContent = '';
  }
  roomFailed = false;
  byId('room-status').textContent = byId('flat-status').textContent = '';
  byId('return-room').textContent = t("切換到 3D 場景");
  roomActive = true;
  byId('room').hidden = false;
  document.body.classList.add('in-room');
  beginRunView();
  classroom.resume();
  byId('room-stage').focus({ preventScroll: true });
}

byId('enter-room').addEventListener('click', enterClassroom);
byId('return-room').addEventListener('click', enterClassroom);
byId('start').addEventListener('click', openFlat);
byId('resume-run').addEventListener('click', resumeSavedRun);
byId('show-new-run').addEventListener('click', showNewGame);
byId('difficulty-picker').addEventListener('change', (event) => {
  if (runActive || !['normal', 'hard'].includes(event.target.value)) return;
  difficulty = event.target.value;
  updateProgress();
});
byId('flat-change-difficulty').addEventListener('click', returnToLobby);
byId('room-home').addEventListener('click', returnToLobby);
byId('flat-open-board').addEventListener('click', showFlatBoard);
byId('flat-open-ending').addEventListener('click', showFlatEnding);
byId('flat-hint-button').addEventListener('click', () => toggleProgressHint('flat'));
byId('dialog-hint-button').addEventListener('click', () => toggleProgressHint('dialog'));
byId('room-hint-button').addEventListener('click', () => {
  if (interactionPending || revealTimer !== null) return;
  showDialog(modeLabel(), t("目前的提示"), element('p', 'progress-hint', currentProgressHint()));
  byId('dialog-hint-button').hidden = true;
});
byId('room-flat').addEventListener('click', openFlat);
byId('room-notebook').addEventListener('click', showNotebook);
byId('room-help').addEventListener('click', () => {
  if (interactionPending || revealTimer !== null) return;
  const content = byId('how-content').cloneNode(true);
  content.removeAttribute('id');
  showDialog(modeLabel(), t("怎麼玩？"), content, button(t("結束本輪並換難度"), chooseDifficulty, 'secondary'));
});
byId('room-interact').addEventListener('click', () => openStation(nearby));
byId('room-close').addEventListener('click', closeDialog);
byId('room-dialog').addEventListener('close', () => {
  if (!roomActive || byId('room-dialog').open) return;
  classroom.pause(false);
  byId('room-stage').focus({ preventScroll: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveRun();
});
window.addEventListener('pagehide', () => saveRun());
updateProgress();
showSaveMenu();

const guideToggle = byId('guide-toggle');
function setGuideExpanded(expanded) {
  guideToggle.setAttribute('aria-expanded', String(expanded));
  guideToggle.textContent = expanded ? trailText('收起', 'Hide') : trailText('進度', 'Progress');
}
setGuideExpanded(false);
guideToggle.addEventListener('click', () => setGuideExpanded(guideToggle.getAttribute('aria-expanded') !== 'true'));
