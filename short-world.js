const shortRoomFiles = {
  page47: page47.files,
  interview: Object.fromEntries(Object.keys(interviewClips).map((id) => [
    `clip-${id.toLowerCase()}`, [t("錄音片段 {0}", id), () => {
      const content = element('div', 'case-stack');
      content.append(...interviewTranscript(id).map((copy) => element('p', null, copy)),
        shortRecording(id.toLowerCase(), t("播放片段 {0}", id)));
      return content;
    }],
  ])),
  notice: Object.fromEntries(noticeFiles.map(({ id, title, notes }) => [
    id === 'door' ? 'arrival-board' : id, [title, () => {
      const content = element('div', 'case-stack');
      content.append(...notes.map((copy) => element('p', null, copy)));
      return content;
    }],
  ])),
  photo: {
    'river-photo': [t("轉傳的暴雨照"), riverPhotoEvidence],
    'survey-map': [t("巡查方位圖"), riverSurveyNote],
    'photo-archive': [t("巡查相簿"), buildPhotoArchive],
  },
  'harbor-chart': {
    'weekly-ledger': [t("每週航線總表"), () => buildFerryLedger(
      [ferryLedger[0], ferryLedger[2]], t("兩週全部班次"))],
    'rain-ledger': [t("雨天複查夾"), () => buildFerryLedger(
      [ferryLedger[1]], t("雨天複查名單"))],
  },
  'harbor-radio': Object.fromEntries(Object.entries(harborRadioFiles).map(([id, [title, copy]]) => [
    id, [title, () => element('p', null, copy)],
  ])),
};
const shortConsoleNames = {
  page47: page47.desk,
  interview: t("錄音剪接台"),
  notice: t("志工報到櫃台"),
  photo: t("照片定位台"),
  'harbor-chart': t("圖表查證台"),
  'harbor-radio': t("通聯比對台"),
};
const shortSearchObjectives = {
  page47: page47.goal,
  interview: t("在錄音室找齊三段錄音，注意每段的聲音和逐字稿。"),
  notice: t("沿著活動中心查看舊海報、工作群草稿、核准回條和入口看板。"),
  photo: t("找到轉傳的暴雨照、巡查方位圖和巡查相簿。"),
  'harbor-chart': t("在房間裡找到每週航線總表和雨天複查夾。"),
  'harbor-radio': t("在房間裡找齊簽退單、調度紀錄及字幕備份。"),
};

let shortRenderer;
let shortSceneId;
let shortRoomIsOpen = false;
let shortRoomRetry = false;
let shortRoomRequest = 0;
let nearbyShortStation = null;
let shortActionPending = false;

function shortStationTitle(scene, station) {
  if (station === 'console') return shortConsoleNames[scene];
  if (station === 'door') return t("出口");
  return shortRoomFiles[scene][station][0];
}

function foundShortFiles(scene, state) {
  const saved = Array.isArray(state.files) ? state.files : [];
  return Object.keys(shortRoomFiles[scene]).filter((id) => saved.includes(id));
}

function shortRoomProgressText(scene, state) {
  const found = foundShortFiles(scene, state);
  const total = Object.keys(shortRoomFiles[scene]).length;
  if (state.done) return t("本案已解開，出口已開。");
  if (found.length === total) return t("線索找齊了。前往「{0}」完成查證。", shortConsoleNames[scene]);
  return shortSearchObjectives[scene];
}

function updateShortRoom() {
  const state = shortState[shortSceneId];
  const total = Object.keys(shortRoomFiles[shortSceneId]).length;
  byId('short-found').textContent = `${foundShortFiles(shortSceneId, state).length}/${total}`;
  byId('short-room-progress').textContent = shortRoomProgressText(shortSceneId, state);
}

function showShortDialog(title, content) {
  if (!shortRoomIsOpen) return;
  stopShortAudio();
  shortRenderer.pause(true);
  byId('short-dialog-tag').textContent = shortCases[shortSceneId].scene;
  byId('short-dialog-title').textContent = title;
  byId('short-dialog-body').replaceChildren(content);
  const dialog = byId('short-dialog');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  byId('short-dialog-title').focus({ preventScroll: true });
}

function shortNotebook(scene, state) {
  const notes = element('div', 'case-stack');
  const found = foundShortFiles(scene, state);
  if (!found.length) notes.append(element('p', null, t("線索本還是空的。走到有標籤的物件旁，拿起資料。")));
  for (const id of found) {
    const [title, content] = shortRoomFiles[scene][id];
    const file = element('article', 'room-file case-stack');
    file.append(element('h3', null, title), content());
    notes.append(file);
  }
  return notes;
}

function revealShortStation(station) {
  const scene = shortSceneId;
  const state = shortState[scene];
  const files = shortRoomFiles[scene];
  const title = shortStationTitle(scene, station);
  if (Object.hasOwn(files, station)) {
    state.files = [...new Set([...foundShortFiles(scene, state), station])];
    updateShortRoom();
    saveShortCases();
    const view = element('div', 'case-stack');
    view.append(files[station][1](), element('p', 'reply', t("這份資料已收進線索本。")));
    showShortDialog(title, view);
    return;
  }
  if (state.done) {
    showShortSolved();
    return;
  }
  if (station === 'door') {
    showShortDialog(title, element('p', null, t("先在操作台完成查證，出口才會打開。")));
    return;
  }
  const found = foundShortFiles(scene, state);
  const missing = Object.keys(files).filter((id) => !found.includes(id));
  if (missing.length) {
    showShortDialog(title, element('p', 'reply', t("操作台還缺資料：{0}。先到房間裡找齊。", missing.map((id) => files[id][0]).join(listDivider))));
    return;
  }
  const wrap = element('div', 'case-stack');
  const references = element('details', 'practice');
  references.append(element('summary', null, t("翻看原始資料")), shortNotebook(scene, state));
  wrap.append(references, shortPuzzle(scene)(state, true));
  showShortDialog(title, wrap);
}

function handleShortStation(station, aim) {
  if (!station || !shortRoomIsOpen || shortActionPending || byId('short-dialog').open) return;
  const clue = Object.hasOwn(shortRoomFiles[shortSceneId], station);
  sound.fx(clue ? (shortSceneId === 'interview' ? 'tap' : 'paper') : 'keys');
  shortActionPending = shortRenderer.animateInteraction(station, clue ? 'take' : 'tap', {
    title: shortStationTitle(shortSceneId, station),
    folder: clue,
  }, aim, () => {
    shortActionPending = false;
    if (shortRoomIsOpen) revealShortStation(station);
  });
}

function stopShortRoom() {
  shortRoomRequest++;
  if (!shortRoomIsOpen) return;
  shortRoomIsOpen = false;
  shortActionPending = false;
  stopShortAudio();
  byId('short-dialog').close();
  shortRenderer?.stop();
  byId('short-room').hidden = true;
  document.body.classList.remove('in-room');
}

function openShortList(fallback = false) {
  const state = shortState[activeShort];
  stopShortRoom();
  if (!fallback) state.view = 'flat';
  byId('short-game').hidden = false;
  renderShortCase();
  if (fallback) byId('short-room-status').textContent = inEnglish
    ? 'The 3D room did not load. Retry or continue in list view.'
    : '3D 場景載入失敗。可以按「重試 3D」或繼續用清單玩。';
  saveShortCases();
  byId('short-title').focus();
}

async function enterShortRoom() {
  const scene = activeShort;
  if (!Object.hasOwn(shortRoomFiles, scene) || shortRoomIsOpen) return;
  if (shortRoomRetry) {
    // Reload the document to clear failed imports and recreate the WebGL context.
    saveShortCases();
    const url = new URL(location.href);
    url.searchParams.set('retryRoom', scene);
    url.searchParams.set('build', Date.now());
    location.replace(url);
    return;
  }
  const request = ++shortRoomRequest;
  const action = byId('short-enter-room');
  const status = byId('short-room-status');
  action.disabled = true;
  status.textContent = t("正在開啟短篇 3D 場景…");
  try {
    if (!shortRenderer) {
      const [{ createClassroom }, { createShortScene }] = await Promise.all([
        import('./classroom.js?v=touch3'),
        import('./short-scenes.js?v=rooms05a'),
      ]);
      if (request !== shortRoomRequest || scene !== activeShort) return;
      shortRenderer = createClassroom({
        stage: byId('short-stage'),
        markers: byId('short-markers'),
        joystick: byId('short-joystick'),
        initialScene: scene,
        createScene: createShortScene,
        onTarget(id, title) {
          nearbyShortStation = id;
          const button = byId('short-interact');
          button.hidden = id === null;
          button.textContent = id ? t("查看{0}", title) : t("查看");
        },
        onInteract: handleShortStation,
        onFailure() {
          shortRoomRetry = true;
          if (shortRoomIsOpen) openShortList(true);
        },
      });
    } else {
      shortRenderer.setChapter(scene);
    }
    shortSceneId = scene;
    const state = shortState[scene];
    state.view = '3d';
    shortRoomIsOpen = true;
    byId('short-game').hidden = true;
    byId('short-room').hidden = false;
    byId('short-room-title').textContent = shortCases[scene].scene;
    document.body.classList.add('in-room');
    if (state.done) shortRenderer.openDoor();
    updateShortRoom();
    saveShortCases();
    shortRenderer.resume();
    byId('short-stage').focus({ preventScroll: true });
  } catch (error) {
    if (request !== shortRoomRequest || scene !== activeShort) return;
    console.warn('Short case room unavailable', error);
    shortRoomRetry = true;
    openShortList(true);
  } finally {
    if (request === shortRoomRequest) {
      action.disabled = false;
      status.textContent = '';
    }
  }
}

function showShortSolved() {
  shortRenderer.openDoor();
  updateShortRoom();
  showShortDialog(t("調查完成"), shortOutcome(shortSceneId, true));
}

function resetShortRoom() {
  byId('short-dialog').close();
  shortRenderer.reset();
  updateShortRoom();
  byId('short-stage').focus({ preventScroll: true });
}

byId('short-flat').addEventListener('click', () => openShortList());
byId('short-home').addEventListener('click', () => leaveShortCase());
byId('short-interact').addEventListener('click', () => handleShortStation(nearbyShortStation));
byId('short-notebook').addEventListener('click', () => {
  if (!shortActionPending && shortRoomIsOpen) showShortDialog(t("線索本"), shortNotebook(shortSceneId, shortState[shortSceneId]));
});
byId('short-room-hint').addEventListener('click', () => {
  if (shortActionPending || !shortRoomIsOpen) return;
  const state = shortState[shortSceneId];
  const missing = Object.keys(shortRoomFiles[shortSceneId]).find((id) => !foundShortFiles(shortSceneId, state).includes(id));
  const copy = state.done ? shortRoomProgressText(shortSceneId, state)
    : missing ? t("先找「{0}」。靠近有名稱標籤的物件，就能查看。", shortStationTitle(shortSceneId, missing))
      : shortHint(shortSceneId, state);
  showShortDialog(t("目前的提示"), element('p', 'progress-hint', copy));
});
byId('short-close').addEventListener('click', () => byId('short-dialog').close());
byId('short-dialog').addEventListener('close', () => {
  if (!shortRoomIsOpen || byId('short-dialog').open) return;
  stopShortAudio();
  shortRenderer.pause(false);
  byId('short-stage').focus({ preventScroll: true });
});

window.addEventListener('DOMContentLoaded', () => {
  const url = new URL(location.href);
  const id = url.searchParams.get('retryRoom');
  if (!Object.hasOwn(shortRoomFiles, id)) return;
  url.searchParams.delete('retryRoom');
  history.replaceState(history.state, '', url);
  openShortCase(id);
  if (shortState[id].view === 'flat') enterShortRoom();
}, { once: true });
