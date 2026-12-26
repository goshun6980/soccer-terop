const DEFAULT_STATE = {
  match: {
    title: "サッカー生中継 試合タイトル",
    venue: "会場未設定",
    period: "1H",
    halfMinutes: 45,
    etMinutes: 15,
    additionalTime: 0,
    isSwapped: false
  },
  timer: {
    isRunning: false,
    startTimestamp: 0,
    elapsedSec: 0
  },
  weather: {
    condition: "晴れ",
    temp: 20.0,
    wind: 1.5,
    updatedAt: "--:--",
    isManual: false
  },
  broadcast: {
    commentator: "",
    playByPlay: ""
  },
  teams: {
    home: {
      name: "HOME チーム",
      shortName: "HOM",
      color: "#2b3038",
      score: 0,
      registeredCount: 25,
      benchCount: 18
    },
    away: {
      name: "AWAY チーム",
      shortName: "AWY",
      color: "#c92a2a",
      score: 0,
      registeredCount: 22,
      benchCount: 18
    }
  },
  players: {
    home: [],
    away: []
  },
  display: {
    scoreMini: true,
    additionalTime: false,
    scoreLarge: false,
    kickoffTitle: false,
    broadcastInfo: false,
    lineupHome: false,
    lineupAway: false,
    playerCard: { visible: false, team: "home", playerId: "" },
    sub: { visible: false, team: "home", inId: "", outId: "" }
  }
};

const PERIOD_LABELS = {
  "1H": "前半",
  "2H": "後半",
  "ET1": "延長前半",
  "ET2": "延長後半",
  "PK": "PK戦"
};

function calcTimerText(timer) {
  let totalSec = timer?.elapsedSec || 0;
  if (timer?.isRunning && timer?.startTimestamp) {
    totalSec += Math.floor((Date.now() - timer.startTimestamp) / 1000);
  }
  if (totalSec < 0) totalSec = 0;
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function getPlayersArray(playersObj, teamKey) {
  const raw = playersObj?.[teamKey];
  if (!raw) return [];
  return Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw);
}
