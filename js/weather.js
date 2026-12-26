const WMO_CODES = {
  0: "快晴", 1: "晴れ", 2: "一部曇り", 3: "曇り",
  45: "霧", 48: "霧氷",
  51: "霧雨", 53: "霧雨", 55: "強い霧雨",
  61: "小雨", 63: "雨", 65: "大雨",
  71: "小雪", 73: "雪", 75: "大雪",
  80: "にわか雨", 81: "強い雨", 82: "激しい雨",
  95: "雷雨"
};

async function fetchOpenMeteoWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FTokyo`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("天気APIの取得に失敗しました");
  const data = await res.json();
  const cur = data.current;
  const now = new Date();
  return {
    condition: WMO_CODES[cur.weather_code] || "不明",
    temp: Math.round(cur.temperature_2m * 10) / 10,
    wind: Math.round(cur.wind_speed_10m * 10) / 10,
    updatedAt: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    isManual: false
  };
}
