const fields = "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,pressure_msl,surface_pressure,weather_code,cloud_cover";
const source = "https://api.open-meteo.com/v1/forecast";

async function getJSON(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Weather service unavailable.");
  return response.json();
}

export async function searchCities(input) {
  if (input.trim().length < 2) return [];
  const query = new URLSearchParams({ name: input.trim(), count: 8, language: "en" });
  const result = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?${query}`);
  return (result.results || []).map(city => ({
    value: `${city.latitude} ${city.longitude}`,
    label: [city.name, city.admin1 === city.name ? null : city.admin1, city.country].filter(Boolean).join(", "),
  }));
}

function condition(code, daylight = true) {
  const [icon, description] =
    code === 0 ? ["01", "Clear sky"] :
    code === 1 ? ["02", "Mainly clear"] :
    code === 2 ? ["03", "Partly cloudy"] :
    code === 3 ? ["04", "Overcast"] :
    code < 50 ? ["50", "Fog"] :
    code < 60 ? ["09", "Drizzle"] :
    code < 70 ? ["10", "Rain"] :
    code < 80 ? ["13", "Snow"] :
    code < 85 ? ["09", "Rain showers"] :
    code < 90 ? ["13", "Snow showers"] : ["11", "Thunderstorms"];
  return { icon: icon + (daylight ? "d" : "n"), description };
}

function adapt(data, index) {
  const value = key => index === undefined ? data[key] : data[key][index];
  return {
    main: {
      temp: value("temperature_2m"), temp_min: value("temperature_2m"),
      temp_max: value("temperature_2m"), feels_like: value("apparent_temperature"),
      pressure: value("surface_pressure"), sea_level: value("pressure_msl"),
      humidity: value("relative_humidity_2m"),
    },
    wind: { speed: value("wind_speed_10m") },
    clouds: { all: value("cloud_cover") },
    weather: [condition(value("weather_code"), index !== undefined || data.is_day !== 0)],
  };
}

export async function loadWeather(lat, lon, signal) {
  const query = new URLSearchParams({
    latitude: lat, longitude: lon, current: fields + ",is_day", hourly: fields,
    timezone: "auto", forecast_days: "7", wind_speed_unit: "ms",
  });
  const { current, hourly } = await getJSON(`${source}?${query}`, signal);
  return {
    current: adapt(current),
    forecast: {
      city: { timezone: 0 },
      list: hourly.time.map((localTime, index) => ({
        ...adapt(hourly, index), dt: Date.parse(localTime + "Z") / 1000,
      })),
    },
  };
}
