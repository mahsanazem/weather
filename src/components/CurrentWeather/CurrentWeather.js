import "./CurrentWeather.css";

const CurrentWeather = ({ data }) => {
  const conditions = data.weather[0];
  const metrics = [
    ["Feels like", `${Math.round(data.main.feels_like)}°C`],
    ["Wind", `${data.wind.speed} m/s`],
    ["Humidity", `${data.main.humidity}%`],
    ["Pressure", `${data.main.pressure} hPa`],
  ];

  return (
    <section className="weather" aria-labelledby="current-city">
      <div className="weather-main">
        <div>
          <h2 id="current-city">{data.city}</h2>
          <p className="temperature">{Math.round(data.main.temp)}<span>°C</span></p>
          <p className="weather-description">{conditions.description}</p>
        </div>
        <img src={`${process.env.PUBLIC_URL}/icons/${conditions.icon}.png`} alt="" className="weather-icon" />
      </div>
      <dl className="weather-metrics">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default CurrentWeather;
