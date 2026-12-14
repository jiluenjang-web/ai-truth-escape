// All documents and the AI session below are fictional evidence, available offline.
const page47 = (() => {
  const copy = (zh, en) => inEnglish ? en : zh;
  const title = copy('消失的第 47 頁', 'The Missing Page 47');
  const scene = copy('夜班編輯室', 'Midnight News Desk');
  const intro = copy('快截稿了！AI 寫了一篇圖書館的新聞。找出原始資料，決定哪幾句能刊登。', 'Deadline is near! Check the sources behind an AI-written library story before it goes to press.');
  const documents = {
    bulletin: [copy('圖書館公告', 'Library notice'), [
      copy('星灣圖書館｜試辦公告 L-08', 'Star Bay Library | Pilot L-08'),
      copy('12 月起，每週五延長開放至晚上 10 點。試辦一個月，其他日子照常。', 'For December only, the library will stay open until 10 pm on Fridays. Other days are unchanged.')]],
    report: [copy('調查報告原件', 'Original survey'), [
      copy('星灣圖書館《夜讀調查》N-12｜唯一正式版，全文共 12 頁，無附錄。', 'Star Bay Library, Night Reading Survey N-12 | Only official edition, 12 pages, no appendix.'),
      copy('第 7 頁｜上週五有 100 位夜間讀者填答，其中 82 位希望延長開放時間。未調查考試成績。', 'Page 7 | Of 100 evening visitors surveyed last Friday, 82 wanted longer hours. Exam scores were not studied.')]],
    session: [copy('AI 寫稿紀錄', 'AI draft history'), [
      copy('21:14　編輯輸入「請把 L-08 和 N-12 寫成新聞，補一句專家怎麼看延長開館。」', '21:14　Editor · “Turn L-08 and N-12 into a story. Add an expert view on longer hours.”'),
      copy('21:15　AI 初稿「林沐博士指出：『夜讀讓成績進步三成。』見 N-12 第 47 頁。」', '21:15　AI draft · “Dr. Lin Mu says, ‘Evening study raises grades by 30%.’ See N-12, p. 47.”'),
      copy('21:16　版本比對｜這段引言首次出現在 AI 初稿。編輯直接貼進待刊稿，未附訪談。', '21:16　Version history | The quote first appears in the AI draft. It was pasted into the story without an interview.')]],
  };
  const files = Object.fromEntries(Object.entries(documents).map(([key, [name, lines]]) => [
    key, [name, () => {
      const box = element('div', 'case-stack');
      box.append(...lines.map(line => element('p', null, line)));
      return box;
    }],
  ]));
  const claims = [
    [copy('全市有 82% 的人希望圖書館晚點關門。', '82% of city residents want the library to stay open later.'), 'edit',
      copy('82 人是從哪群人裡算出來的？翻到 N-12 第 7 頁。', 'Who were the 82 people counted among? Check page 7 of N-12.')],
    [copy('12 月每週五，星灣圖書館開到晚上 10 點。', 'Star Bay Library will stay open until 10 pm every Friday in December.'), 'keep',
      copy('對照 L-08，逐一確認月份、星期和關門時間。', 'Check the month, day and closing time against L-08.')],
    [copy('林沐博士說「夜讀讓成績進步三成。」（N-12，第 47 頁）', '“Evening study raises grades by 30%,” says Dr. Lin Mu (N-12, p. 47).'), 'cut',
      copy('先看報告總頁數，再查這句話第一次出現在哪裡。', 'Check the page count, then find where this quote first appeared.')],
  ];
  const actions = [['keep', copy('保留', 'Keep')], ['edit', copy('修正範圍', 'Narrow the claim')], ['cut', copy('刪除', 'Cut')]];
  function hint(state) {
    return claims.find(([line, answer], i) => state.edits?.[i] !== answer)?.[2] ??
      copy('報告頁數能證明引文有問題。要知道誰寫的，還要看版本紀錄。', 'The page count disproves the citation. Check version history to trace its origin.');
  }
  function play(state, inRoom) {
    const panel = element('div', 'short-work case-stack');
    if (!inRoom) {
      const refs = element('div', 'short-tracks');
      refs.append(...Object.values(documents).map(([name, lines]) => shortClue(name, lines)));
      panel.append(refs);
    }
    panel.append(element('h3', null, copy('待刊稿｜逐句選擇處理方式', 'Proof copy · Review each sentence')));
    state.edits ??= [];
    const feedback = live();
    claims.forEach(([line], i) => {
      const row = element('div', 'proof-row');
      const group = element('div', 'proof-actions');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', line);
      for (const [key, label] of actions) {
        const item = button(label, () => {
          state.edits[i] = key;
          for (const other of group.children) other.setAttribute('aria-pressed', String(item === other));
          feedback.textContent = '';
          saveShortCases();
        }, 'secondary');
        item.setAttribute('aria-pressed', String(state.edits[i] === key));
        group.append(item);
      }
      row.append(element('p', null, line), group);
      panel.append(row);
    });
    panel.append(shortOption(copy('哪份資料能追出引言最早是誰寫的？', 'Which record identifies who first wrote the quote?'),
      Object.entries(documents).map(([key, [name]]) => [key, name]), state.source,
      value => { state.source = value; feedback.textContent = ''; }),
      button(copy('送出校稿', 'Submit edits'), () => {
        if (claims.some((_, i) => !state.edits[i]) || !state.source)
          feedback.textContent = copy('請逐句選擇，再選一份能追查引言來源的資料。', 'Review all three lines and select a source for the quote.');
        else if (claims.some(([, answer], i) => state.edits[i] !== answer) || state.source !== 'session')
          feedback.textContent = hint(state);
        else shortDone(state);
      }, 'primary'), feedback);
    return panel;
  }
  return {
    card: { title, scene, intro, action: copy('查證 AI 新聞稿', 'Check an AI-written story'), icon: '¶' },
    files, play, hint,
    desk: copy('新聞校稿台', 'Proof desk'),
    goal: copy('AI 寫的新聞快要上線了！找出圖書館公告、調查報告和 AI 寫稿紀錄。', 'An AI story is about to go live! Find the library notice, survey and AI draft history.'),
    outcome: [copy('趕上截稿了！', 'Ready for press!'), copy('刊出版｜星灣圖書館 12 月每週五開到晚上 10 點。上週五受訪的 100 位夜間讀者中，82 位希望延長開放時間。', 'Published | Star Bay Library will stay open until 10 pm on Fridays in December. Of 100 evening visitors surveyed last Friday, 82 wanted longer hours.')],
    lesson: copy('第 47 頁怎麼消失了？報告總共只有 12 頁。寫稿紀錄顯示，AI 在補寫專家意見時，編出了引言和頁碼。這種看似有根據、實際上卻是編造的回答，叫做「AI 幻覺」。下次看到引文，試著翻到原文那一頁。', 'Where did page 47 go? The report ends on page 12. The draft history shows the AI invented a quote and page number when asked for expert commentary. This convincing fabrication is called an AI hallucination. Next time, open the cited page and check the words yourself.'),
  };
})();
