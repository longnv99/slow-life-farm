// Synthetic 10:00 UTC+7. No device coordinates.
export const now = Date.parse('2026-12-17T03:00:00Z')
export function forecast() {
  const t = now / 1000
  return {
    timezone: 'Asia/Ho_Chi_Minh', utc_offset_seconds: 25200,
    current_units: { time:'unixtime', interval:'seconds', temperature_2m:'°C', relative_humidity_2m:'%',
      apparent_temperature:'°C', precipitation:'mm', rain:'mm', weather_code:'wmo code',
      cloud_cover:'%', wind_speed_10m:'m/s', wind_direction_10m:'°', is_day:'' },
    current: { time:t, interval:900, temperature_2m:22, relative_humidity_2m:84,
      apparent_temperature:23, precipitation:1, rain:0, weather_code:61, cloud_cover:90,
      wind_speed_10m:4, wind_direction_10m:92, is_day:1 },
    daily_units: { time:'unixtime', sunrise:'unixtime', sunset:'unixtime' },
    daily: { time:[t-36000], sunrise:[t-14400], sunset:[t+28800] },
  }
}
