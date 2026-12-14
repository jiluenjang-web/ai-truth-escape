const newsroomSources = {
  chain: { title: trailText('照片交接紀錄','Photo handoffs'), copy: photoPath },
  generator: { title: trailText('原檔製作紀錄','Production log'), copy: production },
  original: { title: t("檔案庫回傳的 D09 原圖"), copy: t("傳送台 B4 回傳完整的設備展示畫面。上方寫著「裝置連線率」，畫面右上標示為樣本資料。") },
  F: { title: t("投影主機匯出紀錄"), copy: caseFiles.F.lines[1] },
  A: { title: t("試用會議紀錄"), copy: caseFiles.A.lines.slice(0, 2).join(sentenceGap) },
  B: { title: t("教務處發文紀錄"), copy: caseFiles.B.lines.slice(0, 2).join(sentenceGap) },
  radio: { title: t("電台澄清帶 D09・16:45"), copy: t("錄音逐字稿：「我們在 16:45 改了原貼文，刪掉『算成績』。之前轉去別群的圖片，我們改不到。」") },
  H: { title: t("轉傳修改紀錄"), copy: caseFiles.H.lines.join(sentenceGap) },
  C: { title: t("16:12 群組圖卡"), copy: t("群組貼文自稱 92% 是專注率，還說全校八成同意用 AI 打分。附檔是 desk-92.png。") },
  D: { title: t("志工問卷原表"), copy: caseFiles.D.lines.join(sentenceGap) },
  G: { title: t("041 號報告索引"), copy: caseFiles.G.lines[0] },
};

const newsroomClaims = [
  { topic: t("92% 代表什麼？"), options: [t("92% 是學生上課的專注率。"), t("92% 是校慶展示樣本的裝置連線率。"), t("92% 是全校同意試用的比例。")],
    answer: 1, sources: ['original', 'F'], hint: t("找得出原圖欄名，也要找得出是哪一筆匯出紀錄把原圖連到轉傳附件。"),
    reaction: t("有觀眾問：「原圖哪裡寫了專注率？你們確認過群組附件的來源嗎？」") },
  { topic: t("校方實際通過了什麼？"), options: [t("全校下學期會用 AI 監控學生並計分。"), t("學校從未批准任何設備試用。"), t("正式通知只涉及兩間教室自願試用投影設備，試用資料不可用於評分。")],
    answer: 2, sources: ['A', 'B'], hint: t("把會議決議和正式發文配成一組。一份寫用途和限制，一份確認發文對象。"),
    reaction: t("有觀眾收到試用通知，追問：「所以 201、203 教室到底會試用什麼？會拿來算成績嗎？」") },
  { topic: t("舊圖為什麼還在傳？"), options: [t("16:45 改的是原貼文。16:22 已經轉去別群的舊圖仍會流傳。"), t("16:45 更新後，所有群組的舊圖都被系統換掉了。"), t("舊圖是教務處重新發出來的。")],
    answer: 0, sources: ['radio', 'H'], hint: t("找出一份有轉傳時間的紀錄，還有一份能確認更正只改了哪裡的當事人說法。"),
    reaction: t("觀眾貼回別群仍看得到的舊圖，追問：「原文已經改了，為什麼我這裡還是舊的？」") },
  { topic: trailText('投影幕照片證明了什麼？','What does the classroom photo prove?'),
    options: [trailText('同學親自拍到評分系統。','A student photographed the grading system.'),
      trailText('有人用裁圖當參考，讓 AI 生成教室照，把連線率變成了專注力分數。','Someone used the crop to generate a classroom photo with AI, relabeling connectivity as attention.'),
      trailText('只裁掉了照片邊框，畫面內容沒有改。','Only the edges were cropped. The screen is unchanged.')],
    answer: 1, sources: ['chain','generator'],
    hint: trailText('一份紀錄追到原檔，另一份說明它怎麼製作。','Trace the file and document how it was made.'),
    reaction: trailText('觀眾問：怎麼知道製作紀錄對應的是群組那張照片？','How do you know the log belongs to this photo?') },
];

const blankNewsroom = () => ({ trace: photoSteps.map(() => ""), x: 68, y: 26, aligned: false, sourcesRead: false,
  rows: newsroomClaims.map(() => ({ choice: null, sources: ['', ''] })) });
let newsDraft = blankNewsroom();

function resetNewsroom() {
  newsDraft = blankNewsroom();
}

function restoreNewsroom(data) {
  if (!data) return;
  for (const axis of ['x', 'y']) {
    if (Number.isFinite(data[axis])) newsDraft[axis] = Math.max(0, Math.min(100, data[axis]));
  }
  newsDraft.aligned = data.aligned === true;
  newsDraft.trace = photoSteps.map(([, values], i) => values.includes(data.trace?.[i]) ? data.trace[i] : '');
  newsDraft.sourcesRead = traceMatches() && data.sourcesRead === true;
  if (clearedChapters.has(newsroomChapter) && (!data.trace || data.legacy)) {
    // Preserve completed legacy runs with their original ending.
    newsDraft.legacy = true;
    newsDraft.sourcesRead = true;
  }
  newsroomClaims.forEach((claim, index) => {
    const row = data.rows?.[index];
    if (!row) return;
    if (Number.isInteger(row.choice) && claim.options[row.choice]) newsDraft.rows[index].choice = row.choice;
    newsDraft.rows[index].sources = [0, 1].map((slot) => Object.hasOwn(newsroomSources, row.sources?.[slot]) ? row.sources[slot] : '');
  });
}

function newsroomStationComplete(id, cleared) {
  if (id === 'compare-desk') return newsDraft.aligned;
  if (id === 'source-desk') return newsDraft.sourcesRead;
  return cleared;
}

function newsroomHint(guided, cleared) {
  if (cleared) return t("有證據的更正已播出。從出口可以重看報導。");
  if (!newsDraft.aligned) return guided ? t("到截圖比對台，把小圖拖進虛線框，讓兩個 92% 重疊，再確認對位。") : t("數字一樣不代表是同一份檔案。試著讓轉傳圖的筆畫和角標與原圖吻合。");
  if (!newsDraft.sourcesRead) return trailText("到證據桌追查照片。", "Go to the evidence desk. ") + traceHint(guided);
  const pending = newsroomClaims.findIndex((claim, index) => !verifiedLine(claim, newsDraft.rows[index]));
  if (pending < 0) return t("稿件和引用都已就緒，可以確認查證並播出。");
  return guided ? newsroomClaims[pending].hint : t("替每一句話選兩份能互相補足的證據。只引述群組說法，無法證明消息是真的。");
}

function verifiedLine(claim, row) {
  return row.choice === claim.answer && claim.sources.every((id) => row.sources.includes(id));
}

function buildNewsComparison() {
  const wrap = element('section', 'news-panel case-stack');
  const stage = element('div', 'news-compare');
  const original = projectionPicture('full', t("檔案庫原圖，92% 上方寫著裝置連線率，角標為 D09。"));
  const crop = projectionPicture('crop', t("可移動的群組截圖，只保留 92% 和部分角標。"));
  crop.classList.add('news-crop');
  const target = element('span', 'news-target');
  target.setAttribute('aria-hidden', 'true');
  const scaleX = 1 - projectionCrop.width / projectionSize.width;
  const scaleY = 1 - projectionCrop.height / projectionSize.height;
  const correctX = 100 * projectionCrop.x / (projectionSize.width - projectionCrop.width);
  const correctY = 100 * projectionCrop.y / (projectionSize.height - projectionCrop.height);
  stage.style.setProperty('--crop-width', `${100 * (1 - scaleX)}%`);
  stage.style.setProperty('--crop-height', `${100 * (1 - scaleY)}%`);
  target.style.left = `${correctX * scaleX}%`;
  target.style.top = `${correctY * scaleY}%`;
  target.hidden = !assisted() && !newsDraft.aligned;
  stage.append(original, crop, target);
  const controls = element('div', 'news-sliders');
  const sliders = {};
  const feedback = live();
  function paint() {
    crop.style.left = `${newsDraft.x * scaleX}%`;
    crop.style.top = `${newsDraft.y * scaleY}%`;
    for (const axis of ['x', 'y']) sliders[axis].value = newsDraft[axis];
  }
  function move(x, y) {
    newsDraft.x = Math.round(Math.min(100, Math.max(0, x)));
    newsDraft.y = Math.round(Math.min(100, Math.max(0, y)));
    feedback.textContent = '';
    paint();
  }
  for (const [axis, title] of [['x', t("左右位置")], ['y', t("上下位置")]]) {
    const label = element('label', null, title);
    const slider = element('input');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 100;
    slider.disabled = newsDraft.aligned;
    slider.addEventListener('input', () => {
      move(axis === 'x' ? Number(slider.value) : newsDraft.x, axis === 'y' ? Number(slider.value) : newsDraft.y);
      saveRun();
    });
    sliders[axis] = slider;
    label.append(slider);
    controls.append(label);
  }
  let drag = null;
  crop.addEventListener('pointerdown', (event) => {
    if (newsDraft.aligned || !event.isPrimary || event.button !== 0) return;
    drag = { x: newsDraft.x, y: newsDraft.y, clientX: event.clientX, clientY: event.clientY };
    crop.setPointerCapture(event.pointerId);
  });
  crop.addEventListener('pointermove', (event) => {
    if (!drag || !event.isPrimary) return;
    const { width, height } = stage.getBoundingClientRect();
    move(drag.x + 100 * (event.clientX - drag.clientX) / (width * scaleX),
      drag.y + 100 * (event.clientY - drag.clientY) / (height * scaleY));
  });
  crop.addEventListener('lostpointercapture', () => { drag = null; saveRun(); });
  const matched = t("對位成功。裁圖省掉了「裝置連線率」的欄名，也切走了一部分 D09 角標。這份比對已放進稿件證據。");
  const check = button(t("確認截圖對位"), () => {
    const tolerance = assisted() ? 8 : 5;
    if (Math.abs(newsDraft.x - correctX) > tolerance || Math.abs(newsDraft.y - correctY) > tolerance) {
      feedback.textContent = assisted() ? t("還沒對齊。讓裁圖的外框貼近虛線，並讓兩個 92% 重疊。") : t("兩版畫面還沒吻合。比一比數字的筆畫和下方角標的位置。");
      return;
    }
    move(correctX, correctY);
    newsDraft.aligned = true;
    for (const slider of Object.values(sliders)) slider.disabled = true;
    check.disabled = true;
    stage.classList.add('is-aligned');
    target.hidden = false;
    feedback.textContent = matched;
    updateProgress();
  }, 'primary');
  check.disabled = newsDraft.aligned;
  stage.classList.toggle('is-aligned', newsDraft.aligned);
  if (newsDraft.aligned) feedback.textContent = matched;
  paint();
  wrap.append(element('p', null, t("把群組截圖拖回完整畫面。也可以用左右、上下滑桿微調。對齊後，看看群組裁掉了哪些文字。")), stage, controls, check, feedback);
  return wrap;
}

function buildNewsSources(markRead, draggable = false) {
  const wrap = element('div', 'news-sources');
  if (markRead) return photoDesk();
  for (const [id, file] of Object.entries(newsroomSources)) {
    if (['chain','generator'].includes(id) && (!newsDraft.sourcesRead || newsDraft.legacy)) continue;
    const card = element('details', 'news-source');
    const label = element('summary', null, file.title);
    const copy = id === 'original' && !newsDraft.aligned ? t("原圖已回傳，先在截圖比對台確認轉傳圖的位置。") : file.copy;
    card.append(label, element('p', null, copy));
    if (draggable) {
      const handle = element('span', 'news-drag', t("拖曳引用"));
      handle.draggable = true;
      handle.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('text/x-newsroom-source', id);
        event.dataTransfer.effectAllowed = 'copy';
      });
      card.append(handle);
    }
    wrap.append(card);
  }
  return wrap;
}

function buildNewsDesk() {
  if (clearedChapters.has(newsroomChapter)) return chapterEnding();
  const wrap = element('div', 'news-panel case-stack');
  const outcome = element('div', 'news-outcome');
  outcome.setAttribute('role', 'status');
  const headlines = [
    t("版本 A：92% 的學生上課專心，校方即將用 AI 打分。"),
    t("版本 B：傳言全錯，校方從來沒有任何設備試用計畫。"),
  ];
  const drafts = element('ul', 'news-headlines');
  drafts.append(...headlines.map((copy) => element('li', null, copy)));
  wrap.append(element('p', 'case-tag', t("直播前五分鐘")), element('p', null, trailText('核對四句更正稿，每句附上兩份證據。','Verify four corrections with two sources each.')), drafts);
  if (!newsDraft.aligned || !newsDraft.sourcesRead) {
    wrap.append(element('p', 'reply', trailText('先完成截圖對位，再到證據桌調閱照片製作紀錄。完成後重新開啟直播編輯台。','Align the crop and unlock the production log at the evidence desk. Then reopen this desk.')));
    return wrap;
  }
  const files = element('details', 'practice news-files');
  files.append(element('summary', null, t("翻看證據與引用")), element('p', null, t("可以把資料拖到引用欄，或直接用下拉選單。")), buildNewsSources(false, true));
  wrap.append(files);
  function changeDraft() {
    outcome.replaceChildren();
    updateProgress();
  }
  newsroomClaims.forEach((claim, index) => {
    const row = newsDraft.rows[index];
    const card = element('fieldset', 'news-claim');
    card.append(element('legend', null, claim.topic));
    for (const [choice, copy] of claim.options.entries()) {
      const label = element('label', 'news-option');
      const radio = element('input');
      radio.type = 'radio';
      radio.name = `news-claim-${index}-${roomActive ? 'room' : 'flat'}`;
      radio.checked = row.choice === choice;
      radio.addEventListener('change', () => { row.choice = choice; changeDraft(); });
      label.append(radio, element('span', null, copy));
      card.append(label);
    }
    const cites = element('div', 'news-citations');
    const readouts = [0, 1].map((slot) => {
      const label = element('label', null, t("引用 {0}", slot + 1));
      const select = element('select');
      select.setAttribute('aria-label', t("{0} 引用 {1}", claim.topic, slot + 1));
      select.append(new Option(t("選一份證據"), ''));
      for (const [id, file] of Object.entries(newsroomSources)) select.append(new Option(file.title, id));
      select.value = row.sources[slot];
      label.append(select);
      cites.append(label);
      return { label, select };
    });
    readouts.forEach(({ label, select }, slot) => {
      function setSource(id) {
        row.sources[slot] = id;
        if (id && row.sources[1 - slot] === id) row.sources[1 - slot] = '';
        readouts.forEach((entry, position) => { entry.select.value = row.sources[position]; });
        changeDraft();
      }
      select.addEventListener('change', () => setSource(select.value));
      label.addEventListener('dragover', (event) => {
        if (event.dataTransfer.types.includes('text/x-newsroom-source')) event.preventDefault();
      });
      label.addEventListener('drop', (event) => {
        const id = event.dataTransfer.getData('text/x-newsroom-source');
        if (Object.hasOwn(newsroomSources, id)) { event.preventDefault(); setSource(id); }
      });
    });
    card.append(cites);
    wrap.append(card);
  });

  function review() {
    const missing = newsDraft.rows.findIndex((row) => row.choice === null || row.sources.includes(''));
    if (missing >= 0) {
      outcome.textContent = t("「{0}」還沒寫完。選一句更正和兩份證據。", newsroomClaims[missing].topic);
      return;
    }
    const errors = newsroomClaims.filter((claim, index) => !verifiedLine(claim, newsDraft.rows[index]));
    if (!errors.length) {
      completeChapter(t("更正報導已播出"), wrap);
      return;
    }
    const feedback = element('ul');
    for (const claim of errors) feedback.append(element('li', null, `${claim.reaction}${assisted() ? ` ${claim.hint}` : ''}`));
    outcome.replaceChildren(element('strong', null, t("試播室收到觀眾的疑問。修正稿件後可以再試。")), feedback);
  }
  wrap.append(button(t("確認查證並播出"), review, 'primary'), outcome);
  return wrap;
}

function buildNewsStation(id) {
  if (id === 'compare-desk') return buildNewsComparison();
  if (id === 'source-desk') return buildNewsSources(true);
  return buildNewsDesk();
}

function buildBroadcastEnding() {
  const wrap = element('section', 'news-panel case-stack');
  wrap.append(element('p', 'case-tag', t("{0}・四關全通過", modeLabel())), element('h3', null, t("校園新聞更正報導")));
  const report = element('ol', 'news-report');
  if (!newsDraft.legacy) wrap.append(chatPhoto(), element('p', 'reply', photoPath), element('p', null, production));
  for (const claim of newsDraft.legacy ? newsroomClaims.slice(0,3) : newsroomClaims) {
    const line = element('li', null, claim.options[claim.answer]);
    line.append(element('small', null, t("查證來源：{0}", claim.sources.map((id) => newsroomSources[id].title).join(listDivider))));
    report.append(line);
  }
  wrap.append(report, element('p', null, t("同學把附有證據的更正轉回原本的群組。這一次，看到截圖的人也能找到原始資料自己核對。")));
  return wrap;
}
