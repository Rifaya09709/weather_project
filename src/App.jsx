import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");

  const apiKey = "3a9995e8d7c9bd06111d6b58b7e07531"

  // 🌦 Fetch current weather
  const fetchWeather = async (city) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
      );

      if (!response.ok) {
        throw new Error("City not found");
      }

      const data = await response.json();
      setWeather(data);
      setError("");

      // Fetch forecast after current weather loads
      fetchForecast(city);
    } catch (err) {
      setWeather(null);
      setForecast([]);
      setError("City not found. Try again!");
    }
  };

  // 📅 Fetch 5-day forecast
  const fetchForecast = async (city) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`
      );

      const data = await response.json();

      // Pick one forecast per day (filter every 8th item since API gives 3-hour steps)
      const daily = data.list.filter((item, index) => index % 8 === 0);
      setForecast(daily);
    } catch {
      setForecast([]);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim() !== "") {
      fetchWeather(query);
      setQuery("");
    }
  };

  // 🌦 Background class based on weather
  const getWeatherClass = () => {
    if (!weather) return "default";
    const main = weather.weather[0].main.toLowerCase();

    if (main.includes("cloud")) return "cloudy";
    if (main.includes("rain")) return "rainy";
    if (main.includes("snow")) return "snowy";
    if (main.includes("clear")) return "clear";
    return "default";
  };

  return (
    <div className={`app ${getWeatherClass()}`}>
      <div className="container">
        <h1 className="title">Weather Wizard 🌍</h1>

        {/* 🔍 Search */}
        <form className="search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Enter city or country..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        {/* 🚨 Error */}
        {error && <p className="error">{error}</p>}

        {/* 🌤 Current Weather */}
        {weather && (
          <div className="weather-card">
            <h2>
              {weather.name}, {weather.sys.country}
            </h2>
            <img
              src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
            />
            <p className="temp">{Math.round(weather.main.temp)}°C</p>
            <p className="desc">{weather.weather[0].description}</p>
            <div className="details">
              <p>🌡 Feels like: {Math.round(weather.main.feels_like)}°C</p>
              <p>💧 Humidity: {weather.main.humidity}%</p>
              <p>🌬 Wind: {weather.wind.speed} m/s</p>
              <p>📍 Latitude: {weather.coord.lat}</p>
              <p>📍 Longitude: {weather.coord.lon}</p>
            </div>
          </div>
        )}

        {/* 📅 5-Day Forecast */}
        {forecast.length > 0 && (
          <div className="forecast">
            <h3>5-Day Forecast</h3>
            <div className="forecast-cards">
              {forecast.map((day, index) => (
                <div key={index} className="forecast-card">
                  <p>
                    {new Date(day.dt_txt).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
                  </p>
                  <img
                    src={`http://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                    alt={day.weather[0].description}
                  />
                  <p>{Math.round(day.main.temp)}°C</p>
                  <p className="desc">{day.weather[0].description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}