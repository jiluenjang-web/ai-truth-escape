function selectProgressHint({ chapter, guided, found, finished, chapterFound, cleared, pending, ordered, cues, route }) {
  const pick = (normal, hard) => guided ? normal : hard;
  if (!chapter) {
    if (finished) return t("教室已解開。從出口的結案畫面前往深夜電台。");
    if (!found.has('E')) return pick(t("先到教室正前方的投影幕，看看流傳的截圖。"), t("先找一個能看到影像的地方。截圖本身就是線索。"));
    if (!found.has('F')) return pick(t("在投影幕按「看完整畫面」。查看原圖後，主機的匯出紀錄會出現。"), t("你已看到轉傳圖。換個角度，確認同一張圖在被裁切前是什麼樣子。"));
    if (!found.has('A') || !found.has('B')) return pick(t("到講台查看會議紀錄和發文紀錄，注意開會和正式發文的時間不同。"), t("找到兩份可以區分「校方開過會」和「正式公告已發出」的資料。"));
    if (!found.has('C') || !found.has('D')) return pick(t("到佈告欄找群組圖卡和問卷。留意問卷問了什麼、是誰填的。"), t("追查「八成」的說法。找出寫著這個數字的貼文，以及它用的資料。"));
    if (!found.has('G')) return pick(t("到後排置物櫃讀抽屜標籤。它和投影主機的匯出紀錄有關。"), t("主機匯出紀錄提到一份交接資料。找找哪裡收著紙本。"));
    if (!found.has('H')) return pick(t("置物櫃的第一位數看資料類別，第二位看主機紀錄的交接尾碼。把兩份資料對起來。"), t("抽屜的兩位數各有不同的意思。手上的兩份紀錄各能解釋其中一位。"));
    if (pending) return guided ? t("線索已齊。打開線索本，繼續回答「{0}」。{1}", pending.title.replace(/[？?]$/, ''), pending.hint) : t("八份資料已齊。在線索本把傳言內容、原始資料、兩者之間的連結一起核對。");
    if (!ordered.length) return t("四項推理都完成了。到出口排時間線，從最早的事件開始。");
    return pick(t("對照主機匯出、最初貼文、正式發文和原貼文更正的時間。開會時間和正式發文時間不同。"), t("時間線要用各事件實際發生的時間。有些資料同時記了好幾件事。"));
  }

  if (chapter === 1) {
    if (cleared) return t("播音已完成。帶著線索本裡的暗號，前往地下檔案庫。");
    if (!chapterFound.has('tape')) return pick(t("打開線索本找教室的畫面代號和更正時間，再到錄音架選兩者都相符的錄音。"), t("錄音架的標籤有兩個欄位。它們都能和上一關的紀錄對照。"));
    if (!chapterFound.has('station-log')) return pick(t("錄音已找到。接著去值班桌讀播放規則，看看哪段要緊接第一段。"), t("你已知道開頭。找一份能限制其餘三段位置的紀錄。"));
    return cues.length ? pick(t("檢查接在第一段後的暗號，再比對剩下兩段誰在前。排錯可以撤回。"), t("回看值班紀錄，分清楚「緊接」和「在前面」的差別。"))
      : pick(t("到播音台，用錄音帶的開頭標記當第一段，再用值班紀錄排後面三段。"), t("把錄音的開頭和另外一份播放規則放在一起看。"));
  }

  if (chapter === newsroomChapter) return newsroomHint(guided, cleared);
  if (cleared) return t("已找回更正資料。到出口前往校園新聞編輯室。");
  if (!chapterFound.has('archive-index')) return pick(t("到檔案索引，用線索本裡教室的案號查出要從哪一格開始。"), t("起點跟電台播了什麼無關。回想最早一關帶來的案件資料。"));
  if (!chapterFound.has('legend')) return pick(t("到側牆讀路線圖例。上面的每個暗號都代表一種移動方向。"), t("從線索本找出哪些資訊能決定順序，再找一份能把它翻成動作的資料。"));
  return route.length ? pick(t("已經在排路線。確認第一格來自索引，再按電台暗號原順序查圖例，每次只走一格。"), t("檢查你排好的格子。起點、移動順序、每格方向都要對。"))
    : pick(t("去傳送台。先點案號對應的起點，再按電台暗號的順序走四步。"), t("傳送台要用到兩個房間帶出的東西。一個決定起點，另一個決定接下來怎麼走。"));
}
