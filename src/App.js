import { useRef, useState } from "react";
import { loadWeather } from "./api";
import "./App.css";
import CurrentWeather from "./components/CurrentWeather/CurrentWeather";
import Forecast from "./components/Forecast/Forecast";
import Search from "./components/Search/Search";

function App() {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [request, setRequest] = useState(null);
  const activeRequest = useRef(null);

  const handleOnSearchChange = async (searchData) => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setRequest({ city: searchData.label, loading: true });
    const [lat, lon] = searchData.value.split(" ");
    try {
      const { current: weatherData, forecast: forecastData } = await loadWeather(lat, lon, controller.signal);
      if (controller.signal.aborted) return;
      setCurrentWeather({ ...weatherData, city: searchData.label });
      setForecast(forecastData);
      setRequest(null);
    } catch {
      if (!controller.signal.aborted) setRequest({ city: searchData.label, loading: false });
    }
  };

  const icon = currentWeather?.weather?.[0]?.icon || "";
  const theme = icon.endsWith("n")
    ? "night"
    : /^(09|10|11)/.test(icon)
    ? "rain"
    : "day";

  return (
    <div className="weather-app" data-theme={theme}>
      <main className="container">
        <header className="app-header">
          <h1><img src={process.env.PUBLIC_URL + "/icons/02d.png"} alt="" width="42" height="42" />Weather</h1>
          <Search onSearchChange={handleOnSearchChange} />
        </header>
        {request && (
          <p className="weather-status" role="status">
            {request.loading
              ? `Loading weather for ${request.city}…`
              : `Weather for ${request.city} is unavailable. Try searching again.`}
          </p>
        )}
        <div className={forecast ? "weather-content has-forecast" : "weather-content"}>
          {currentWeather && <CurrentWeather data={currentWeather} />}
          {forecast && <Forecast data={forecast} />}
          {!currentWeather && (
            <section className="weather-empty">
              <img src={process.env.PUBLIC_URL + "/icons/02d.png"} alt="" width="128" height="128" />
              <h2>Find your local forecast</h2>
              <p>Search for a city to see current conditions and the days ahead.</p>
            </section>
          )}
        </div>
        <p className="footer">Customized by Mahsa Nazem · Weather data by <a href="https://open-meteo.com/">Open-Meteo</a></p>
      </main>
    </div>
  );
}

export default App;
