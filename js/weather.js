/**
 * Open-Meteo API 天候取得 & 手動上書き連携
 */
const WMO_WEATHER_MAP = {
  0: "快晴",
  1: "晴れ",
  2: "一部曇り",
  3: "曇り",
  45: "霧",
  48: "着氷性の霧",
  51: "弱い霧雨",
  53: "霧雨",
  55: "強い霧雨",
  61: "弱い雨",
  63: "雨",
  65: "強い雨",
  71: "弱い雪",
  73: "雪",
  75: "強い雪",
  80: "にわか雨",
  81: "強いにわか雨",
  82: "激しいにわか雨",
  95: "雷雨"
};

async function fetchOpenMeteoWeather(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    throw new Error("緯度・経度の数値が不正です。");
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}` +
    `&longitude=${encodeURIComponent(longitude)}` +
    `&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FTokyo`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Open-Meteo API エラー (HTTP ${res.status})`);
  }

  const data = await res.json();
  if (!data || !data.current) {
    throw new Error("天候データの取得形式が不正です。");
  }

  const code = data.current.weather_code;
  const label = WMO_WEATHER_MAP[code] || `コード:${code}`;
  const temp = `${data.current.temperature_2m}℃`;
  const wind = `${data.current.wind_speed_10m}m/s`;
  const autoText = `${label} / ${temp} / 風 ${wind}`;

  return {
    autoText,
    autoTemp: temp,
    autoWind: wind,
    weatherCode: code,
    updatedAt: Date.now()
  };
}

function getEffectiveWeatherText(weatherNode) {
  if (!weatherNode) return "---";
  if (weatherNode.mode === "manual" && weatherNode.manualText && weatherNode.manualText.trim() !== "") {
    return weatherNode.manualText.trim();
  }
  return weatherNode.autoText && weatherNode.autoText.trim() !== ""
    ? weatherNode.autoText.trim()
    : "---";
}

window.fetchOpenMeteoWeather = fetchOpenMeteoWeather;
window.getEffectiveWeatherText = getEffectiveWeatherText;
