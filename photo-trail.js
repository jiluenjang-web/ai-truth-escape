// Fictional transfer records. Only the newsroom can match an export to its creator.
const trailText = (zh, en) => inEnglish ? en : zh;
const attachment = trailText('16:12・第二張附件 P17.png｜「剛剛在教室拍的，螢幕上真的寫專注力 92%！」', '16:12 · Second attachment P17.png | “Just took this in class. The screen really says 92% attention!”');
const relay = trailText('電台收件簿｜16:22 轉傳包。照片重新命名後才入庫。P71 → K6、P17 → K9、P19 → K2。', 'Radio intake | 16:22 forward. Photos were renamed for storage. P71 → K6, P17 → K9, P19 → K2.');
const vault = trailText('B4 原檔索引｜電台檔號 → 原檔指紋末四碼。K2 → 9DC1、K6 → 31AF、K9 → 8C42。改名不會改變檔案內容。', 'B4 index | Radio ID → last four characters of the file fingerprint. K2 → 9DC1, K6 → 31AF, K9 → 8C42. Renaming leaves the file contents intact.');
const exportLog = trailText('編輯室匯出簿｜16:06・31AF、16:10・8C42、16:18・9DC1。用指紋查出匯出時間，才能調閱製作紀錄。', 'Newsroom exports | 16:06 · 31AF, 16:10 · 8C42, 16:18 · 9DC1. Match the fingerprint to an export time to open its production log.');
const photoPath = 'P17 → K9 → 8C42 → 16:10';
const production = trailText('16:10・8C42｜AI 圖像生成完成。參考圖 desk-92.png。輸入指令「把這個 92% 放到教室投影幕上，標題改成 AI 專注力分數，做得像手機隨手拍的照片。」', '16:10 · 8C42 | AI image generated from desk-92.png. Prompt: “Put this 92% on a classroom screen, title it AI ATTENTION SCORE and make it look like a phone snapshot.”');
const photoSteps = [
  [trailText('① 教室・照片附件', '① Classroom · Photo'), ['P71','P17','P19'], 'P17'],
  [trailText('② 電台・入庫檔號', '② Radio · Storage ID'), ['K9','K2','K6'], 'K9'],
  [trailText('③ 檔案庫・指紋末碼', '③ Vault · Fingerprint'), ['31AF','9DC1','8C42'], '8C42'],
  [trailText('④ 編輯室・匯出時間', '④ Newsroom · Export time'), ['16:18','16:10','16:06'], '16:10'],
];
function chatPhoto() {
  const figure = element('figure', 'chat-photo');
  const img = element('img');
  img.src = 'P17.png';
  img.alt = trailText('教室照片，投影幕寫著 AI 專注力分數 92%。', 'Classroom photo with a projected AI attention score of 92%.');
  img.width = 1536;
  img.height = 1024;
  figure.append(img, element('figcaption', null, attachment));
  return figure;
}
function traceHint(guided) {
  if (!guided) return trailText('照片改過檔名。找出每次交接時，哪個欄位能接上下一份紀錄。', 'The photo was renamed. Which field links each handoff to the next?');
  const step = photoSteps.findIndex(([, , answer], i) => newsDraft.trace[i] !== answer);
  return [
    trailText('到證據桌看第二張附件。照片和裁圖的檔名不同。', 'At the evidence desk, check the second attachment. The crop and photo have different names.'),
    trailText('用照片編號查電台收件簿，別把兩個數字看反了。', 'Look up the photo ID in the radio log. Watch the order of the digits.'),
    trailText('拿 K 開頭的檔號去對 B4 原檔索引。', 'Match the K number to the B4 index.'),
    trailText('看編輯室匯出簿，找指紋相同的時間。', 'Match the fingerprint in the newsroom export log.'),
  ][step] ?? trailText('在證據桌調閱製作紀錄。', 'Open the production log at the evidence desk.');
}
function photoDesk() {
  const wrap = element('section', 'news-panel case-stack');
  function render() {
    wrap.replaceChildren(element('h3', null, trailText('這張照片是誰做的？', 'Who made this photo?')), chatPhoto());
    if (newsDraft.sourcesRead) {
      wrap.append(element('strong', 'reply', photoPath), element('p', null, production),
        element('p', null, trailText('兩份紀錄已加入引用清單。到直播編輯台完成報導。', 'Both records are ready to cite. Finish the story at the editing desk.')), buildNewsSources(false));
      return;
    }
    const fields = element('div', 'news-citations');
    const feedback = live();
    const refs = element('details', 'news-source');
    refs.open = assisted();
    refs.append(element('summary', null, trailText('翻看電台與檔案庫紀錄', 'Review radio and vault records')),
      element('p', null, relay), element('p', null, vault));
    photoSteps.forEach(([title, values], i) => {
      const label = element('label', null, title);
      const select = element('select');
      select.append(new Option(t("請選擇"), ''), ...values.map(value => new Option(value, value)));
      select.value = newsDraft.trace[i];
      select.onchange = () => { newsDraft.trace[i] = select.value; feedback.textContent = ''; updateProgress(); };
      label.append(select);
      fields.append(label);
    });
    wrap.append(refs, element('p', null, exportLog), fields, button(trailText('調閱製作紀錄', 'Open production log'), () => {
      if (newsDraft.trace.includes('')) {
        feedback.textContent = trailText('先填完四個欄位。', 'Complete all four fields first.');
        return;
      }
      if (!traceMatches()) {
        feedback.textContent = traceHint(assisted());
        return;
      }
      newsDraft.sourcesRead = true;
      updateProgress();
      render();
      const result = wrap.querySelector('strong');
      result.tabIndex = -1;
      result.focus();
    }, 'primary'), feedback);
  }
  render();
  return wrap;
}
function traceMatches() {
  return photoSteps.every(([, , answer], i) => newsDraft.trace[i] === answer);
}
