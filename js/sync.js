/**
 * 共通状態定義・期間ラベル・タイムスタンプ基準タイマー算出
 */
const PERIOD_LABELS = {
  PRE: "試合前",
  H1: "前半",
  HT: "HT",
  H2: "後半",
  ET1: "延前",
  ET2: "延後",
  PK: "PK",
  FT: "終了"
};

const DEFAULT_STATE = {
  match: {
    tournament: "",
    matchTitle: "",
    venue: "",
    kickoffDate: "",
    commentator: "",
    analyst: "",
    halfMinutes: 45,
    extraMinutes: 20,
    period: "H1",
    swapped: false,
    scoreHome: 0,
    scoreAway: 0,
    goalEvents: {
      home: {},
      away: {}
    }
  },
  teams: {
    home: {
      name: "",
      shortName: "",
      color: "#223a70",
      coach: ""
    },
    away: {
      name: "",
      shortName: "",
      color: "#6b7280",
      coach: ""
    }
  },
  timer: {
    running: false,
    startTimestamp: 0,
    baseSeconds: 0,
    addedTime: 0,
    showAddedTime: false
  },
  weather: {
    mode: "auto", // auto | manual
    latitude: 35.158,
    longitude: 136.968,
    locationName: "名古屋市千種区",
    autoText: "---",
    autoTemp: "",
    autoWind: "",
    manualText: "",
    updatedAt: 0
  },
  display: {
    topScore: false,
    lowerScore: false,
    kickoffTitle: false,
    broadcastInfo: false,
    lineupHome: false,
    lineupAway: false,
    subHome: false,
    subAway: false,
    playerCard: false
  },
  selection: {
    playerCardTeam: "home",
    playerCardId: "",
    subHomeIn: "",
    subHomeOut: "",
    subAwayIn: "",
    subAwayOut: ""
  },
  players: {
    home: {},
    away: {}
  }
};

/**
 * タイムスタンプ差分から現在の経過秒数を算出
 */
function calcTimerSeconds(timer) {
  if (!timer) return 0;
  const base = Number(timer.baseSeconds) || 0;
  if (timer.running && timer.startTimestamp) {
    const elapsed = Math.floor((Date.now() - Number(timer.startTimestamp)) / 1000);
    return Math.max(0, base + elapsed);
  }
  return Math.max(0, base);
}

/**
 * 秒数を MM:SS 形式のテキストに整形
 */
function calcTimerText(timer) {
  const totalSec = calcTimerSeconds(timer);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * 選手オブジェクト/配列をソート済み配列に変換
 */
function getPlayersArray(playersNode) {
  if (!playersNode) return [];
  const arr = Array.isArray(playersNode)
    ? playersNode.filter(Boolean)
    : Object.keys(playersNode).map((k) => ({ id: k, ...playersNode[k] }));
  return arr.sort((a, b) => (Number(a.number) || 999) - (Number(b.number) || 999));
}

/**
 * 空文字・null・undefined を "---" に変換
 */
function safeText(val) {
  if (val === null || val === undefined) return "---";
  const s = String(val).trim();
  return s === "" ? "---" : s;
}

window.PERIOD_LABELS = PERIOD_LABELS;
window.DEFAULT_STATE = DEFAULT_STATE;
window.calcTimerSeconds = calcTimerSeconds;
window.calcTimerText = calcTimerText;
window.getPlayersArray = getPlayersArray;
window.safeText = safeText;
