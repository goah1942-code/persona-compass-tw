/**
 * 心向羅盤核心量表
 *
 * 本檔案的題目、計分文字與類型摘要均為本專案重新撰寫，未改寫或翻譯
 * MBTI、OEJTS、16Personalities、Truity 或其他線上測驗的題目。
 *
 * 正分代表各向度的第一個字母：E、S、T、J；負分代表 I、N、F、P。
 */

export const ASSESSMENT_VERSION = "1.0.0-alpha.2";

export const dimensions = {
  EI: {
    first: "E",
    second: "I",
    firstLabel: "向外互動",
    secondLabel: "向內沉澱",
    prompt: "你通常如何恢復能量、整理想法與進入互動？",
  },
  SN: {
    first: "S",
    second: "N",
    firstLabel: "具體實況",
    secondLabel: "整體可能",
    prompt: "你通常先注意現況細節，還是關聯與可能性？",
  },
  TF: {
    first: "T",
    second: "F",
    firstLabel: "原則分析",
    secondLabel: "價值關係",
    prompt: "你做決定時，通常先校準一致原則，還是人與價值？",
  },
  JP: {
    first: "J",
    second: "P",
    firstLabel: "收斂安排",
    secondLabel: "彈性探索",
    prompt: "你面對外在生活時，通常先定案安排，還是保留調整空間？",
  },
};

export const letterMeanings = {
  E: {
    label: "向外互動",
    description: "較常在互動、討論或實際參與中整理想法並取得動能；這不等於一定健談或喜歡所有社交場合。",
  },
  I: {
    label: "向內沉澱",
    description: "較常先留出自己的空間，在內在整理後再投入互動；這不等於害羞、孤僻或不擅長表達。",
  },
  S: {
    label: "具體實況",
    description: "較常先注意可觀察的事實、細節與已有經驗，再由現況推進；這不等於缺少想像力。",
  },
  N: {
    label: "整體可能",
    description: "較常先看關聯、模式與尚未發生的可能，再回頭補足細節；這不等於忽略現實或只會空想。",
  },
  T: {
    label: "原則分析",
    description: "做決定時較常先校準邏輯、一致原則與因果影響；這不等於沒有感情或不在乎別人。",
  },
  F: {
    label: "價值關係",
    description: "做決定時較常先衡量價值、人際影響與對人的意義；這不等於不講道理或缺乏分析能力。",
  },
  J: {
    label: "收斂安排",
    description: "面對外在生活時較常先定方向、排順序並完成收斂；這不等於固執，也不是在評判別人。",
  },
  P: {
    label: "彈性探索",
    description: "面對外在生活時較常保留選項，邊探索邊依新資訊調整；這不等於拖延或無法完成事情。",
  },
};

const q = (id, dimension, key, facet, text, weight = 1) => ({
  id,
  dimension,
  key,
  facet,
  text,
  weight,
});

export const questions = [
  // E / I：能量、表達、互動節奏、注意焦點，各 8 題正反向平衡。
  q("EI01", "EI", 1, "energy", "經過一段忙碌後，和別人交換近況通常能讓我重新有精神。", 1.05),
  q("EI02", "EI", -1, "energy", "連續和人互動幾個小時後，我通常需要一段安靜時間才想再交談。", 1.1),
  q("EI03", "EI", 1, "expression", "一個想法還沒完全成形時，說出來討論常能幫我把它想清楚。", 1.0),
  q("EI04", "EI", -1, "expression", "我傾向先在心裡整理好觀點，再加入快速進行的討論。", 1.05),
  q("EI05", "EI", 1, "initiation", "到了不熟悉的場合，我通常能自然地主動和一兩個人開啟話題。", 1.0),
  q("EI06", "EI", -1, "observation", "進入一個新群體時，我多半先觀察現場氣氛，再決定怎麼參與。", 0.95),
  q("EI07", "EI", 1, "collaboration", "有即時來回的團體合作，比長時間獨自處理更能維持我的注意力。", 1.05),
  q("EI08", "EI", -1, "depth", "比起在許多短談話間移動，我更享受少數深入而安靜的交流。", 0.95),
  q("EI09", "EI", 1, "sharing", "遇到讓我興奮的新發現時，我通常很快就想讓別人知道。", 0.9),
  q("EI10", "EI", -1, "processing", "遇到強烈感受或重大事件時，我通常先自己消化，再決定要不要分享。", 0.9),
  q("EI11", "EI", 1, "connection", "如果獨自工作太久，我會主動找人說話或一起做事來轉換狀態。", 1.05),
  q("EI12", "EI", -1, "focus", "只要環境合適，我可以長時間獨自投入，而不會想找人互動。", 1.05),
  q("EI13", "EI", 1, "participation", "在會議中，我常會在觀點尚未完全修整前先加入討論。", 0.95),
  q("EI14", "EI", -1, "interruption", "沒有預告的電話或交談，通常會打斷我的節奏多於帶來活力。", 0.95),
  q("EI15", "EI", 1, "network", "我喜歡成為把不同人介紹給彼此、促成連結的那個人。", 0.95),
  q("EI16", "EI", -1, "leisure", "有一個完全自由的下午時，我多半會選擇獨處或低刺激的活動。", 1.0),

  // S / N：證據、學習、記憶、構想，各 8 題正反向平衡。
  q("SN01", "SN", 1, "learning", "學習新工具時，有一個實際範例讓我跟著操作，通常比先聽完整原理更有效。", 1.0),
  q("SN02", "SN", -1, "possibility", "聽到一個新提案時，我的注意力常會先跑向它未來可能延伸出的方向。", 1.0),
  q("SN03", "SN", 1, "evidence", "一項建議如果有相近案例的實際結果支持，我會更容易信任它。", 0.95),
  q("SN04", "SN", -1, "pattern", "我常在表面無關的事件之間，看見相似的模式或共同主題。", 1.05),
  q("SN05", "SN", 1, "accuracy", "別人描述一段流程時，我容易注意到步驟、數量或順序是否對得上。", 1.05),
  q("SN06", "SN", -1, "analogy", "要理解複雜內容時，一個能說明整體概念的比喻通常對我很有幫助。", 0.9),
  q("SN07", "SN", 1, "recall", "回想一場談話時，我通常先記得實際說過的內容，而不是它可能暗示的意思。", 1.0),
  q("SN08", "SN", -1, "exploration", "在討論怎麼執行之前，我喜歡先展開幾種不同的可能方向。", 1.0),
  q("SN09", "SN", 1, "planning", "開始規劃時，我傾向先盤點現有資源、限制和眼前可做的事。", 1.05),
  q("SN10", "SN", -1, "meaning", "資訊有些模糊時，我常會自動推想背後的意義或尚未說出的關聯。", 1.0),
  q("SN11", "SN", 1, "utility", "面對一個漂亮的新概念，我會很快追問它在真實情境中要怎麼運作。", 0.95),
  q("SN12", "SN", -1, "vision", "看到一個現有系統時，我很自然會想像它還能變成什麼不同的樣子。", 1.05),
  q("SN13", "SN", 1, "quality", "檢查成果時，我常先發現格式、用詞或實際資料中的小落差。", 0.95),
  q("SN14", "SN", -1, "framework", "接觸大量資訊時，我傾向先建立概念地圖，再逐步補進細節。", 1.0),
  q("SN15", "SN", 1, "instructions", "收到任務時，清楚的完成條件與具體範例會讓我更快進入狀況。", 0.95),
  q("SN16", "SN", -1, "novelty", "當做法變得過於例行，我常想換一個角度，即使原方法仍然可用。", 0.9),

  // T / F：兩者都能理性也能關懷，題目測量的是決策時先校準的焦點。
  q("TF01", "TF", 1, "criteria", "意見衝突時，我傾向先確認大家是否使用相同的判斷標準。", 1.05),
  q("TF02", "TF", -1, "impact", "做困難決定時，我會先想這個決定對各個當事人的實際感受與處境有何影響。", 1.05),
  q("TF03", "TF", 1, "consistency", "即使某個選項令人同情，我仍會檢查它能否套用成前後一致的原則。", 1.0),
  q("TF04", "TF", -1, "understanding", "提出批評前，我通常會先弄清楚這件事對對方為什麼重要。", 0.95),
  q("TF05", "TF", 1, "feedback", "給建議時，我偏好直接指出問題與可驗證的改善方式。", 0.95),
  q("TF06", "TF", -1, "trust", "處理衝突時，我願意多花一些時間，讓關係中的信任不被犧牲。", 1.0),
  q("TF07", "TF", 1, "problem", "團隊氣氛緊張時，我常先把注意力拉回問題定義與因果關係。", 1.05),
  q("TF08", "TF", -1, "needs", "評估一項規則是否公平時，我會特別看它是否容納了不同人的合理需要。", 0.95),
  q("TF09", "TF", 1, "revision", "只要證據與推理更完整，即使不符合原本立場，我也容易改變決定。", 0.9),
  q("TF10", "TF", -1, "support", "看到夥伴失去動力時，我通常會先調整互動方式，再處理工作本身。", 1.0),
  q("TF11", "TF", 1, "allocation", "資源不足時，我傾向用明確且可比較的效益標準來排優先順序。", 1.05),
  q("TF12", "TF", -1, "values", "兩個方案效果接近時，是否符合我和團隊重視的價值會成為關鍵。", 1.05),
  q("TF13", "TF", 1, "outcome", "判斷一個行動時，我會刻意把善意動機和實際造成的結果分開檢視。", 0.95),
  q("TF14", "TF", -1, "delivery", "必須說出難聽但重要的事時，我會仔細選擇時機與表達方式。", 0.9),
  q("TF15", "TF", 1, "debate", "只要彼此尊重，我享受把觀點拿來辯證，即使最後沒有取得共識。", 0.95),
  q("TF16", "TF", -1, "commitment", "團體做決定時，我會留意結果是否是大家真正願意承擔，而不只是表面同意。", 1.0),

  // J / P：安排、定案、應變、探索，各 8 題正反向平衡。
  q("JP01", "JP", 1, "milestones", "面對重要目標時，我會很快把它拆成有順序的階段與期限。", 1.05),
  q("JP02", "JP", -1, "options", "新資訊可能出現時，我偏好先保留幾個選項，不急著定案。", 1.05),
  q("JP03", "JP", 1, "structure", "大致確定的計畫會釋放我的注意力，讓我更能專心做事。", 1.0),
  q("JP04", "JP", -1, "adaptation", "原訂行程突然改變時，我通常能很快切換，而不會覺得節奏被破壞。", 0.95),
  q("JP05", "JP", 1, "closure", "條件已經足夠時，我寧可先做決定，之後再依情況微調。", 1.05),
  q("JP06", "JP", -1, "discovery", "開始處理一件新任務時，我常在動手的過程中才逐漸找到最佳路線。", 1.0),
  q("JP07", "JP", 1, "tracking", "把待辦事項和完成狀態清楚列出來，會讓我感到踏實。", 0.95),
  q("JP08", "JP", -1, "flexibility", "有一段可自由調整的時間範圍，通常比固定到明確時刻更適合我。", 1.0),
  q("JP09", "JP", 1, "logistics", "出遠門前，我偏好先處理交通、住宿與必要物品等主要安排。", 0.95),
  q("JP10", "JP", -1, "improvisation", "遇到限制時，我常能直接利用現場資源即興找到可行做法。", 0.95),
  q("JP11", "JP", 1, "completion", "尚未完成的重要事情容易停留在我的注意力裡，直到我把它處理掉。", 1.0),
  q("JP12", "JP", -1, "sequence", "做大型任務時，我可能先從最有興趣的部分開始，再回頭整理順序。", 1.0),
  q("JP13", "JP", 1, "meeting", "會議結束前，我希望確認結論、負責人與下一步。", 1.05),
  q("JP14", "JP", -1, "momentum", "時間逐漸接近期限時，我往往更容易集中精神並快速推進。", 1.0),
  q("JP15", "JP", 1, "commitment", "一旦答應了時間，我會傾向提早安排，避免最後才臨時處理。", 0.95),
  q("JP16", "JP", -1, "openness", "如果太早把每一步都安排好，我反而會覺得探索空間受到限制。", 1.05),
];

export const typeProfiles = {
  ISTJ: {
    name: "穩序落地者",
    summary: "傾向先掌握事實與責任，再用清楚的秩序把承諾完成。你可能重視可靠、可追蹤與前後一致。",
    strengths: ["把抽象任務轉成可執行流程", "記住關鍵細節並維持品質", "在混亂中建立穩定節奏"],
    watch: "計畫已經失去效益時，仍可能因責任感而撐得太久。",
    experiment: "在下一份計畫中保留一個『重新評估』時間點，而不是只保留完成期限。",
  },
  ISFJ: {
    name: "細察守成者",
    summary: "傾向安靜觀察實際需要，並以穩定、有照顧感的方式維持日常運作。",
    strengths: ["察覺他人未明說的具體需要", "長期維持細節與承諾", "讓合作環境更安全可預期"],
    watch: "為了不讓別人失望，可能太晚才說出自己的負荷。",
    experiment: "本週在答應新任務前，先說出目前容量與一項必要條件。",
  },
  INFJ: {
    name: "深意引路者",
    summary: "傾向從安靜觀察中整合人的需要與長期意義，再尋找能真正改變現況的路線。",
    strengths: ["看見事件背後的長期脈絡", "把價值轉成有方向的行動", "進行深入而有信任感的對話"],
    watch: "理想與責任同時拉高時，可能在別人看見前就耗盡能量。",
    experiment: "把一個重要理想縮成七天內可驗證的小行動，並設定停止條件。",
  },
  INTJ: {
    name: "遠略建模者",
    summary: "傾向獨立整理複雜模式，建立能通往長期目標的系統與判準。",
    strengths: ["從複雜資訊中建立結構", "預先辨識系統瓶頸", "以長期效益重整做法"],
    watch: "當內在模型很清楚時，可能低估他人需要的脈絡與溝通時間。",
    experiment: "提出方案時，先補上一段『這對每位參與者會改變什麼』。",
  },
  ISTP: {
    name: "靜準解題者",
    summary: "傾向先冷靜觀察現況，再用最直接的方式拆解問題並即時調整。",
    strengths: ["快速定位實際故障點", "在壓力下保持操作彈性", "用精簡方法驗證可行性"],
    watch: "問題尚未成為眼前阻礙時，可能不想提早投入規劃或說明。",
    experiment: "替目前任務設定一個最小的預警指標，達到時就提前處理。",
  },
  ISFP: {
    name: "真感調和者",
    summary: "傾向細緻感受當下的人與環境，以不張揚但真實的方式回應重要價值。",
    strengths: ["感受細微氛圍與美感", "尊重個別差異", "在現場找到柔軟可行的調整"],
    watch: "為了維持自由與和諧，可能延後處理需要明確界線的事情。",
    experiment: "選一件卡住的小事，用一句具體需求加一個期限說清楚。",
  },
  INFP: {
    name: "價值尋光者",
    summary: "傾向在內在價值與想像世界中尋找方向，希望選擇能忠於自己也尊重他人的可能。",
    strengths: ["辨識行動是否符合核心價值", "想像不同人的內在處境", "為理想找到獨特表達"],
    watch: "選項都牽涉重要價值時，可能因不願犧牲任何一面而停在原地。",
    experiment: "把決定改成可逆的小測試，用真實回饋取代一次到位的壓力。",
  },
  INTP: {
    name: "概念拆解者",
    summary: "傾向獨立追查概念之間的關係，透過質疑假設來建立更精確的理解。",
    strengths: ["找出論證中的隱藏前提", "重組複雜概念", "提出不受既有框架限制的解法"],
    watch: "持續優化模型時，可能讓可用的第一版太晚出現。",
    experiment: "為一個想法設定六十分鐘，時間到就交付能被測試的最小版本。",
  },
  ESTP: {
    name: "臨場推進者",
    summary: "傾向快速讀取現場訊號，以直接互動與實際試驗推動事情前進。",
    strengths: ["在變動中迅速抓住可行機會", "用行動取得真實回饋", "帶動現場節奏與決斷"],
    watch: "眼前回饋很強時，可能低估延後才會出現的成本。",
    experiment: "重大行動前多問一次：如果三個月後失敗，最可能是哪個早期訊號被忽略？",
  },
  ESFP: {
    name: "共感體驗者",
    summary: "傾向投入當下的人與體驗，用自然互動讓環境更有活力與參與感。",
    strengths: ["快速感受現場需要", "讓人容易加入與表達", "把抽象目標轉成可體驗的行動"],
    watch: "為了照顧眼前氣氛，可能把不愉快但重要的後續安排往後放。",
    experiment: "活動或會議結束前，立刻記下唯一最重要的後續行動與時間。",
  },
  ENFP: {
    name: "可能催化者",
    summary: "傾向從人與想法的連結中看見新可能，並用熱情邀請他人一起探索。",
    strengths: ["連結看似無關的人與點子", "啟動新方向的動能", "看見他人尚未展開的潛力"],
    watch: "新的可能持續出現時，既有承諾可能失去新鮮感而難以收尾。",
    experiment: "開始新計畫前，先指定一個既有項目的完成、交接或停止方式。",
  },
  ENTP: {
    name: "變局試想者",
    summary: "傾向透過交流與辯證快速產生替代方案，喜歡測試既有規則是否還有更好的版本。",
    strengths: ["快速提出多條解題路線", "在辯論中發現盲點", "面對變局重新組合資源"],
    watch: "享受探索與辯證時，可能讓需要穩定感的人不確定下一步。",
    experiment: "每次提出新方向時，同步說明目前決定、未決事項與下次定案時間。",
  },
  ESTJ: {
    name: "明序統籌者",
    summary: "傾向快速釐清目標、標準與責任，讓資源依照可追蹤的方式運作。",
    strengths: ["建立清楚分工與節點", "在壓力下維持決策效率", "把資源集中到可量化成果"],
    watch: "效率壓力升高時，可能太快把尚未說出的顧慮視為阻力。",
    experiment: "定案前安排一輪只收集風險、不立即反駁的三分鐘發言。",
  },
  ESFJ: {
    name: "和序凝聚者",
    summary: "傾向透過清楚安排與積極互動，讓每個人知道自己如何參與並受到照顧。",
    strengths: ["建立有溫度的合作秩序", "記得承諾與人的具體需要", "促進群體參與和互助"],
    watch: "群體反應不一致時，可能把必要的差異當成關係出了問題。",
    experiment: "邀請一位不同意的人說明需求，先重述到對方認可，再討論方案。",
  },
  ENFJ: {
    name: "共願帶領者",
    summary: "傾向整合人們的潛力與共同方向，透過互動和安排推動成長。",
    strengths: ["讀取群體動力", "把共同價值轉成行動", "鼓勵他人承擔更大的可能"],
    watch: "投入他人成長時，可能把不屬於自己的責任也背在身上。",
    experiment: "幫助別人前先確認：對方要的是傾聽、建議，還是共同承擔？",
  },
  ENTJ: {
    name: "目標架構者",
    summary: "傾向迅速看見可擴張的方向，並建立決策、資源與時程架構來達成目標。",
    strengths: ["在複雜局面建立優先順序", "把願景轉成系統", "推動困難但必要的決策"],
    watch: "目標清楚時，可能把關係成本或恢復時間當成次要變數。",
    experiment: "在里程碑中加入一項人員負荷指標，和成果指標一起檢查。",
  },
};

export function validateAnswer(value) {
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric >= 1 && numeric <= 5;
}

export function scoreAssessment(answerMap) {
  const missing = questions.filter((item) => !validateAnswer(answerMap?.[item.id]));
  if (missing.length) {
    throw new Error(`尚有 ${missing.length} 題未完成：${missing.map((item) => item.id).join(", ")}`);
  }

  const results = {};
  for (const [dimensionId, meta] of Object.entries(dimensions)) {
    const items = questions.filter((item) => item.dimension === dimensionId);
    let raw = 0;
    let max = 0;
    let firstVotes = 0;
    let secondVotes = 0;
    let firstIntensity = 0;
    let secondIntensity = 0;
    const keyedResponses = [];

    for (const item of items) {
      const centered = Number(answerMap[item.id]) - 3;
      const keyed = centered * item.key;
      raw += keyed * item.weight;
      max += 2 * item.weight;
      keyedResponses.push(keyed);
      if (keyed > 0) {
        firstVotes += 1;
        firstIntensity += Math.abs(keyed);
      } else if (keyed < 0) {
        secondVotes += 1;
        secondIntensity += Math.abs(keyed);
      }
    }

    const normalizedUnrounded = max === 0 ? 0 : raw / max;
    const normalized = Math.abs(normalizedUnrounded) < 1e-10 ? 0 : normalizedUnrounded;
    const roundedSecondPercent = Math.round(((1 - normalized) / 2) * 100);
    let selectedDirection = normalized >= 0 ? 1 : -1;
    let tieBreak = "score";
    let secondPercent = roundedSecondPercent;

    if (roundedSecondPercent === 50) {
      if (firstVotes !== secondVotes) {
        selectedDirection = firstVotes > secondVotes ? 1 : -1;
        tieBreak = "answer-count";
      } else if (firstIntensity !== secondIntensity) {
        selectedDirection = firstIntensity > secondIntensity ? 1 : -1;
        tieBreak = "answer-strength";
      } else if (raw !== 0) {
        selectedDirection = raw > 0 ? 1 : -1;
        tieBreak = "weighted-score";
      } else {
        selectedDirection = 1;
        tieBreak = "fixed-fallback";
      }
      secondPercent = selectedDirection > 0 ? 49 : 51;
    }

    const firstPercent = 100 - secondPercent;
    const absolute = Math.abs(normalized);
    const state = absolute < 0.12 ? "boundary" : absolute < 0.3 ? "leaning" : "clear";
    const nonNeutral = keyedResponses.filter((value) => value !== 0);
    const directionalAgreement = nonNeutral.length
      ? nonNeutral.filter((value) => Math.sign(value) === selectedDirection).length / nonNeutral.length
      : 0;

    results[dimensionId] = {
      ...meta,
      raw: Number(raw.toFixed(3)),
      normalized: Number(normalized.toFixed(4)),
      firstPercent,
      secondPercent,
      letter: selectedDirection > 0 ? meta.first : meta.second,
      alternateLetter: selectedDirection > 0 ? meta.second : meta.first,
      firstVotes,
      secondVotes,
      neutralVotes: items.length - firstVotes - secondVotes,
      firstIntensity,
      secondIntensity,
      displayAdjustedFrom50: roundedSecondPercent === 50,
      tieBreak,
      state,
      directionalAgreement: Number(directionalAgreement.toFixed(3)),
    };
  }

  const type = ["EI", "SN", "TF", "JP"].map((id) => results[id].letter).join("");
  const boundaryDimensions = Object.entries(results)
    .filter(([, result]) => result.state === "boundary")
    .map(([id]) => id);
  const answers = questions.map((item) => Number(answerMap[item.id]));
  const neutralRate = answers.filter((value) => value === 3).length / answers.length;
  const extremeRate = answers.filter((value) => value === 1 || value === 5).length / answers.length;
  const sameAnswerRate = Math.max(...[1, 2, 3, 4, 5].map((value) => answers.filter((answer) => answer === value).length)) / answers.length;
  const qualityFlags = [];
  const meanDirectionalAgreement =
    Object.values(results).reduce((sum, result) => sum + result.directionalAgreement, 0) /
    Object.keys(results).length;
  if (neutralRate >= 0.35) qualityFlags.push("neutral-heavy");
  if (sameAnswerRate >= 0.7) qualityFlags.push("low-variation");
  if (extremeRate >= 0.8) qualityFlags.push("extreme-heavy");
  if (meanDirectionalAgreement < 0.7) qualityFlags.push("low-consistency");
  const classificationUsable =
    !qualityFlags.includes("neutral-heavy") &&
    !qualityFlags.includes("low-variation") &&
    !qualityFlags.includes("low-consistency") &&
    boundaryDimensions.length < 3;

  return {
    version: ASSESSMENT_VERSION,
    type,
    profile: typeProfiles[type],
    classificationUsable,
    dimensions: results,
    boundaryDimensions,
    quality: {
      neutralRate: Number(neutralRate.toFixed(3)),
      extremeRate: Number(extremeRate.toFixed(3)),
      sameAnswerRate: Number(sameAnswerRate.toFixed(3)),
      meanDirectionalAgreement: Number(meanDirectionalAgreement.toFixed(3)),
      flags: qualityFlags,
    },
  };
}

export function getAlternateTypes(result) {
  if (!result?.boundaryDimensions?.length) return [];
  return result.boundaryDimensions.slice(0, 2).map((dimensionId) => {
    const index = ["EI", "SN", "TF", "JP"].indexOf(dimensionId);
    const chars = result.type.split("");
    chars[index] = result.dimensions[dimensionId].alternateLetter;
    const type = chars.join("");
    return { type, profile: typeProfiles[type], dimensionId };
  });
}

export function buildResultSummary(result) {
  const confidenceLabel = result.classificationUsable ? "一般信心" : "低信心參考";
  const lines = [`我的四向度人格偏好結果：${result.type}｜${result.profile.name}（${confidenceLabel}）`];
  for (const id of ["EI", "SN", "TF", "JP"]) {
    const item = result.dimensions[id];
    const tieNote = item.displayAdjustedFrom50 ? "；中線依作答方向判定" : "";
    lines.push(
      `${item.firstLabel} ${item.firstPercent}% ／ ${item.secondLabel} ${item.secondPercent}%（${item.first} ${item.firstVotes} 題、${item.second} ${item.secondVotes} 題${tieNote}）`,
    );
  }
  if (!result.classificationUsable) {
    lines.push("這次回答較中立、變化較低，或多個向度接近中線；四字母仍會顯示，但只適合當作低信心的比較起點。");
  }
  lines.push("這是心向羅盤的教育性自我探索結果，不是官方 MBTI® 評量，也不是心理診斷。");
  return lines.join("\n");
}
