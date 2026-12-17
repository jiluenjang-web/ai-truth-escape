const campaignKey = 'ai-truth-escape:campaign';
let pickedChapter = null;
const chapterKey = (index, level) => campaignKey + ':pick:' + index + ':' + level;
function currentSaveKey() {
  return pickedChapter === null ? campaignKey : chapterKey(pickedChapter, difficulty);
}
const saveVersion = 1;
const roundMs = 15 * 60 * 1000;
let savedRaw = null;

function readSavedGame(key = currentSaveKey()) {
  try {
    const raw = localStorage.getItem(key);
    if (key === currentSaveKey()) savedRaw = raw;
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== saveVersion || !Number.isInteger(data.chapter) ||
      data.chapter < 0 || data.chapter >= chapters.length || !['normal', 'hard'].includes(data.difficulty) ||
      !['3d', 'flat'].includes(data.view)) return null;
    return data;
  } catch {
    return null;
  }
}

function saveRun(replace = false) {
  if (!runActive) return;
  const saveKey = currentSaveKey();
  try {
    if (!replace && localStorage.getItem(saveKey) !== savedRaw) {
      showSaveStatus(t("另一個分頁已更新存檔。這個分頁的進度暫時無法儲存。"));
      return;
    }
    const data = {
      version: saveVersion,
      chapter,
      difficulty,
      view: roomActive ? '3d' : 'flat',
      remainingMs: Math.max(0, deadline === null ? (resumedMs ?? chapterDuration()) : deadline - Date.now()),
      finished,
      found: [...found],
      visited: [...visited],
      links: Object.fromEntries([...links].map(([id, entry]) => [
        id, { choice: entry.choice, files: [...entry.files], solved: entry.solved },
      ])),
      activeDeduction,
      ordered,
      chapterFound: [...chapterFound],
      cleared: [...clearedChapters],
      cues,
      route,
      newsDraft,
    };
    const raw = JSON.stringify(data);
    localStorage.setItem(saveKey, raw);
    savedRaw = raw;
    showSaveStatus('');
  } catch {
    showSaveStatus(t("目前無法在這個瀏覽器儲存進度。"));
  }
}

function showSaveStatus(message) {
  for (const id of ['flat-save-status', 'room-save-status']) {
    byId(id).textContent = message;
    byId(id).hidden = !message;
  }
}

function restoreRun(data) {
  const validEntries = (list, allowed) => Array.isArray(list) ? list.filter((entry) => allowed.includes(entry)) : [];
  const uniqueEntries = (list, allowed) => [...new Set(validEntries(list, allowed))];
  chapter = data.chapter;
  difficulty = data.difficulty;
  finished = data.finished === true;
  const duration = chapterDuration();
  resumedMs = Number.isFinite(data.remainingMs) ? Math.min(duration, Math.max(0, data.remainingMs)) : duration;
  for (const input of document.querySelectorAll('input[name="difficulty"]')) input.checked = input.value === difficulty;
  for (const code of uniqueEntries(data.found, Object.keys(caseFiles))) found.add(code);
  for (const id of uniqueEntries(data.visited, Object.keys(locations))) visited.add(id);
  for (const question of deductions) {
    const entry = data.links?.[question.id];
    if (!entry) continue;
    const state = links.get(question.id);
    if (Number.isInteger(entry.choice) && entry.choice >= 0 && entry.choice < question.choices.length) state.choice = entry.choice;
    state.files = new Set(uniqueEntries(entry.files, [...found]).slice(0, question.files.length));
    state.solved = entry.solved === true && state.choice === question.answer &&
      question.files.every((code) => state.files.has(code));
  }
  activeDeduction = links.has(data.activeDeduction) ? data.activeDeduction : null;
  ordered.push(...uniqueEntries(data.ordered, timelineAnswer));
  for (const key of uniqueEntries(data.chapterFound, ['tape', 'station-log', 'archive-index', 'legend'])) chapterFound.add(key);
  for (const index of uniqueEntries(data.cleared, [1, 2, newsroomChapter])) clearedChapters.add(index);
  cues.push(...uniqueEntries(data.cues, cueOrder));
  const tiles = [...'ABCD'].flatMap((row) => [...'1234'].map((col) => row + col));
  route.push(...validEntries(data.route, tiles).slice(0, archiveRoute.length));
  restoreNewsroom(data.newsDraft);
  classroom?.setChapter(chapter);
  if (chapter ? clearedChapters.has(chapter) : finished) classroom?.openDoor();
}
