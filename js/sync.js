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
  return `${mm}:${ss}`; }  function getPlayersArray(playersObj, teamKey) { const raw = playersObj?.[teamKey]; if (!raw) return []; return Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw); } ```  ---  ### 3. `js/weather.js`  ```javascript const WMO_CODES = { 0: "快晴", 1: "晴れ", 2: "一部曇り", 3: "曇り", 45: "霧", 48: "霧氷", 51: "霧雨", 53: "霧雨", 55: "強い霧雨", 61: "小雨", 63: "雨", 65: "大雨", 71: "小雪", 73: "雪", 75: "大雪", 80: "にわか雨", 81: "強い雨", 82: "激しい雨", 95: "雷雨" };  async function fetchOpenMeteoWeather(lat, lon) { const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=ms&timezone=Asia\%2FTokyo`; const res = await fetch(url); if (!res.ok) throw new Error("天気APIの取得に失敗しました"); const data = await res.json(); const cur = data.current; const now = new Date(); return { condition: WMO_CODES[cur.weather_code] \vert{}\vert{} "不明", temp: Math.round(cur.temperature_2m * 10) / 10, wind: Math.round(cur.wind_speed_10m * 10) / 10, updatedAt: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`, isManual: false }; } ```  ---  ### 4. `output.html`  ```html <!DOCTYPE html> <html lang="ja"> <head> <meta charset="UTF-8"> <title>SoccerTelop Output</title> <link rel="preconnect" href="https://fonts.googleapis.com"> <link href="https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=Open+Sans:wght@600;700&display=swap" rel="stylesheet"> <link href="css/style.css" rel="stylesheet"> </head> <body class="output-body">  <!-- 左上スコア＆タイマー --> <div id="layer-score-mini" class="telop-layer score-mini"> <div class="score-mini-period" id="out-mini-period">前半</div> <div class="score-mini-team"> <span class="team-bar" id="out-mini-left-bar"></span> <span id="out-mini-left-name">HOM</span> </div> <div class="score-mini-score"> <span id="out-mini-left-score">0</span> <span>-</span> <span id="out-mini-right-score">0</span> </div> <div class="score-mini-team"> <span id="out-mini-right-name">AWY</span> <span class="team-bar" id="out-mini-right-bar"></span> </div> <div class="score-mini-timer" id="out-mini-timer">00:00</div> <div class="score-mini-at" id="out-mini-at" style="display:none;">+0</div> </div>  <!-- 右上：解説・実況・天候 3点セット（初期非表示） --> <div id="layer-broadcast-info" class="telop-layer broadcast-info"> <div class="broadcast-info-row"> <span class="broadcast-info-label">解説</span> <span id="out-commentator">—</span> </div> <div class="broadcast-info-row"> <span class="broadcast-info-label">実況</span> <span id="out-play-by-play">—</span> </div> <div class="broadcast-info-row"> <span class="broadcast-info-label">天候</span> <span id="out-weather-cond">晴れ</span> <span id="out-weather-temp">20.0℃</span> <span id="out-weather-wind">風 1.5m/s</span> </div> </div>  <!-- 下部スコア大（センターサークル再開時） --> <div id="layer-score-large" class="telop-layer score-large"> <div class="score-large-inner"> <div class="score-large-team"> <span class="team-bar" id="out-lg-left-bar"></span> <span id="out-lg-left-name">HOME</span> </div> <div class="score-large-box"> <span id="out-lg-left-score">0</span> - <span id="out-lg-right-score">0</span> </div> <div class="score-large-team right"> <span id="out-lg-right-name">AWAY</span> <span class="team-bar" id="out-lg-right-bar"></span> </div> </div> <div class="score-large-sub" id="out-lg-sub">前半</div> </div>  <!-- 下部キックオフタイトル --> <div id="layer-kickoff" class="telop-layer kickoff-title"> <div class="kickoff-title-main" id="out-kickoff-title">試合タイトル</div> <div class="kickoff-title-sub" id="out-kickoff-venue">会場</div> </div>  <!-- 選手情報テロップ --> <div id="layer-player-card" class="telop-layer player-card-telop"> <div class="player-card-head"> <span id="out-pc-team">チーム名</span> <span id="out-pc-pos">POS</span> </div> <div class="player-card-body"> <div class="player-card-no" id="out-pc-no">10</div> <div> <div class="player-card-name" id="out-pc-name">選手名</div> <div class="player-card-meta" id="out-pc-meta"></div> </div> </div> <div class="player-card-stats" id="out-pc-stats"></div> </div>  <!-- 選手交代 (IN / OUT) --> <div id="layer-sub" class="telop-layer sub-telop"> <div class="sub-row"> <span class="sub-badge in">IN</span> <span id="out-sub-in">#12 選手名</span> </div> <div class="sub-row" style="border-top:1px solid rgba(255,255,255,0.2);"> <span class="sub-badge out">OUT</span> <span id="out-sub-out">#10 選手名</span> </div> </div>  <!-- スタメン一覧 --> <div id="layer-lineup" class="telop-layer lineup-telop"> <div class="lineup-header"> <div class="lineup-title" id="out-lineup-team">チーム名</div> <div class="lineup-count" id="out-lineup-count">登録 0名 / ベンチ入り 0名</div> </div> <div class="lineup-list" id="out-lineup-list"></div> </div>  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script> <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script> <script src="js/firebase-config.js"></script> <script src="js/sync.js"></script> <script> let currentState = DEFAULT_STATE;  function setVisible(id, flag) { document.getElementById(id).classList.toggle("is-visible", !!flag); }  function render(state) { currentState = Object.assign({}, DEFAULT_STATE, state, { match: Object.assign({}, DEFAULT_STATE.match, state.match \vert{}\vert{} {}), timer: Object.assign({}, DEFAULT_STATE.timer, state.timer \vert{}\vert{} {}), weather: Object.assign({}, DEFAULT_STATE.weather, state.weather \vert{}\vert{} {}), broadcast: Object.assign({}, DEFAULT_STATE.broadcast, state.broadcast \vert{}\vert{} {}), display: Object.assign({}, DEFAULT_STATE.display, state.display \vert{}\vert{} {}) });  const d = currentState.display; const m = currentState.match; const t = currentState.teams \vert{}\vert{} DEFAULT_STATE.teams;  const leftKey = m.isSwapped ? "away" : "home"; const rightKey = m.isSwapped ? "home" : "away"; const left = t[leftKey] \vert{}\vert{} DEFAULT_STATE.teams.home; const right = t[rightKey] \vert{}\vert{} DEFAULT_STATE.teams.away;  // 左上スコア＆タイマー document.getElementById("out-mini-period").textContent = PERIOD_LABELS[m.period] \vert{}\vert{} m.period; document.getElementById("out-mini-left-name").textContent = left.shortName; document.getElementById("out-mini-right-name").textContent = right.shortName; document.getElementById("out-mini-left-bar").style.backgroundColor = left.color; document.getElementById("out-mini-right-bar").style.backgroundColor = right.color; document.getElementById("out-mini-left-score").textContent = left.score ?? 0; document.getElementById("out-mini-right-score").textContent = right.score ?? 0; const atEl = document.getElementById("out-mini-at"); atEl.textContent = `+${m.additionalTime || 0}`;
      atEl.style.display = d.additionalTime ? "flex" : "none";
      setVisible("layer-score-mini", d.scoreMini);

      // 右上：解説・実況・天候 3点セット
      const bc = currentState.broadcast;
      const w = currentState.weather;
      document.getElementById("out-commentator").textContent = bc.commentator || "—";
      document.getElementById("out-play-by-play").textContent = bc.playByPlay || "—";
      document.getElementById("out-weather-cond").textContent = w.condition || "";
      document.getElementById("out-weather-temp").textContent = `${w.temp ?? "--"}℃`; document.getElementById("out-weather-wind").textContent = `風 ${w.wind ?? "--"}m/s`;
      setVisible("layer-broadcast-info", !!d.broadcastInfo);

      // 下部スコア大
      document.getElementById("out-lg-left-name").textContent = left.name;
      document.getElementById("out-lg-right-name").textContent = right.name;
      document.getElementById("out-lg-left-bar").style.backgroundColor = left.color;
      document.getElementById("out-lg-right-bar").style.backgroundColor = right.color;
      document.getElementById("out-lg-left-score").textContent = left.score ?? 0;
      document.getElementById("out-lg-right-score").textContent = right.score ?? 0;
      document.getElementById("out-lg-sub").textContent = `${m.title} ｜${PERIOD_LABELS[m.period] || m.period}`;
      setVisible("layer-score-large", d.scoreLarge);

      // キックオフタイトル
      document.getElementById("out-kickoff-title").textContent = m.title;
      document.getElementById("out-kickoff-venue").textContent = m.venue;
      setVisible("layer-kickoff", d.kickoffTitle);

      // 選手情報カード
      const pc = d.playerCard || {};
      if (pc.visible && pc.playerId) {
        const list = getPlayersArray(currentState.players, pc.team);
        const p = list.find(x => x.id === pc.playerId);
        if (p) {
          const teamInfo = t[pc.team] || {};
          document.getElementById("out-pc-team").textContent = `${teamInfo.name}（登録${teamInfo.registeredCount || 0}名 / ベンチ${teamInfo.benchCount \vert{}\vert{} 0}名）`; document.getElementById("out-pc-pos").textContent = p.pos \vert{}\vert{} ""; document.getElementById("out-pc-no").textContent = p.no \vert{}\vert{} ""; document.getElementById("out-pc-name").textContent = p.name \vert{}\vert{} ""; const metaParts = []; if (p.age) metaParts.push(`${p.age}歳`);
          if (p.grade) metaParts.push(p.grade);
          if (p.height || p.weight) metaParts.push(`${p.height \vert{}\vert{} "-"}cm / ${p.weight || "-"}kg`);
          if (p.origin) metaParts.push(p.origin);
          document.getElementById("out-pc-meta").textContent = metaParts.join(" ｜ ");
          const statsParts = [`得点: ${p.goals \vert{}\vert{} 0}`, `YC: ${p.yc || 0}`, `RC: ${p.rc \vert{}\vert{} 0}`]; if (p.comment) statsParts.push(`「${p.comment}」`);
          document.getElementById("out-pc-stats").textContent = statsParts.join(" ");
          setVisible("layer-player-card", true);
        } else {
          setVisible("layer-player-card", false);
        }
      } else {
        setVisible("layer-player-card", false);
      }

      // 選手交代
      const sub = d.sub || {};
      if (sub.visible) {
        const list = getPlayersArray(currentState.players, sub.team);
        const pIn = list.find(x => x.id === sub.inId);
        const pOut = list.find(x => x.id === sub.outId);
        document.getElementById("out-sub-in").textContent = pIn ? `#${pIn.no}${pIn.
