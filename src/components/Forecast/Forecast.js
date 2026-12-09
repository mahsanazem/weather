import "./Forecast.css";

const formatDay = new Intl.DateTimeFormat("en", {
  weekday: "long",
  timeZone: "UTC",
});

function groupByLocalDay(list, timezone) {
  const days = new Map();

  for (const item of list) {
    const localDate = new Date((item.dt + timezone) * 1000);
    const dateKey = localDate.toISOString().slice(0, 10);
    const distanceFromNoon = Math.abs(localDate.getUTCHours() - 12);
    const day = days.get(dateKey);

    days.set(dateKey, {
      date: localDate,
      low: Math.min(day?.low ?? Infinity, item.main.temp_min),
      high: Math.max(day?.high ?? -Infinity, item.main.temp_max),
      sample: !day || distanceFromNoon < day.distanceFromNoon ? item : day.sample,
      distanceFromNoon: Math.min(day?.distanceFromNoon ?? Infinity, distanceFromNoon),
    });
  }

  return days;
}

export default function Forecast({ data }) {
  const days = groupByLocalDay(data.list, data.city.timezone);

  return (
    <section className="forecast" aria-labelledby="forecast-title">
      <h2 id="forecast-title">Daily forecast</h2>
      <div className="forecast-days">
        {Array.from(days, ([key, { date, low, high, sample }]) => (
          <details key={key} className="forecast-day">
            <summary>
              <img src={`${process.env.PUBLIC_URL}/icons/${sample.weather[0].icon}.png`} alt="" width="44" height="44" />
              <strong>{formatDay.format(date)}</strong>
              <span className="forecast-description">{sample.weather[0].description}</span>
              <span className="forecast-range">
                <span aria-label="Low">{Math.round(low)}°</span>
                <strong aria-label="High">{Math.round(high)}°</strong>
              </span>
            </summary>
            <dl className="forecast-details">
              <div><dt>Feels like</dt><dd>{Math.round(sample.main.feels_like)}°C</dd></div>
              <div><dt>Wind</dt><dd>{sample.wind.speed} m/s</dd></div>
              <div><dt>Humidity</dt><dd>{sample.main.humidity}%</dd></div>
              <div><dt>Pressure</dt><dd>{sample.main.pressure} hPa</dd></div>
              <div><dt>Cloud cover</dt><dd>{sample.clouds.all}%</dd></div>
              <div><dt>Sea-level pressure</dt><dd>{sample.main.sea_level} hPa</dd></div>
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
