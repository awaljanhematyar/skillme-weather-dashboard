// SkillMe Week 3 — Live Weather from the Open-Meteo API
// Two chained async calls: city name -> coordinates (geocoding API),
// then coordinates -> current weather + 7-day forecast (forecast API).
// Temperatures come from the API in Celsius; the °C/°F toggle converts them.

const QUICK_CITIES = ["Kabul", "Herat", "Kandahar", "Mazar-i-Sharif"];

let currentWeather = null; // mapped into the Week 2 data shape
let unit = "C"; // "C" or "F"
let isLoading = false;

const citySelector = document.getElementById("city-selector");
const forecastRow = document.getElementById("forecast-row");
const statusEl = document.getElementById("status");
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");

// Open-Meteo weather_code -> emoji + readable condition text.
function getWeatherEmoji(code) {
  if (code === 0) return "☀️"; // clear sky
  if (code === 1 || code === 2) return "🌤️"; // mainly clear / partly cloudy
  if (code === 3) return "☁️"; // overcast
  if (code === 45 || code === 48) return "🌫️"; // fog
  if (code >= 51 && code <= 57) return "🌦️"; // drizzle
  if (code >= 61 && code <= 67) return "🌧️"; // rain
  if (code >= 71 && code <= 77) return "❄️"; // snow
  if (code >= 80 && code <= 82) return "🌦️"; // rain showers
  if (code === 85 || code === 86) return "🌨️"; // snow showers
  if (code >= 95) return "⛈️"; // thunderstorm
  return "🌍";
}

function getWeatherCondition(code) {
  const conditions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Freezing drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Rain showers",
    82: "Violent rain showers",
    85: "Snow showers",
    86: "Snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Thunderstorm with hail",
  };
  return conditions[code] || "Unknown conditions";
}

// Step 1: turn a city name into coordinates with the geocoding API.
async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding request failed (${response.status})`);
  }
  const data = await response.json();
  // A missing "results" field means no city matched.
  if (!data.results || data.results.length === 0) {
    return null;
  }
  const place = data.results[0];
  return {
    name: place.name,
    country: place.country || "",
    latitude: place.latitude,
    longitude: place.longitude,
  };
}

// Step 2: fetch current weather + daily forecast for those coordinates.
async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "7",
    timezone: "auto",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) {
    throw new Error(`Weather request failed (${response.status})`);
  }
  return response.json();
}

// Convert the API response into the same shape the Week 2 render code used.
function mapWeatherData(place, data) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    city: place.country ? `${place.name}, ${place.country}` : place.name,
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    condition: getWeatherCondition(data.current.weather_code),
    icon: getWeatherEmoji(data.current.weather_code),
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m),
    forecast: data.daily.time.map((date, index) => ({
      day: dayNames[new Date(`${date}T12:00:00`).getDay()],
      icon: getWeatherEmoji(data.daily.weather_code[index]),
      condition: getWeatherCondition(data.daily.weather_code[index]),
      max: data.daily.temperature_2m_max[index],
      min: data.daily.temperature_2m_min[index],
    })),
  };
}

function formatTemp(celsius) {
  const value = unit === "F" ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius);
  return `${value}°${unit}`;
}

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.classList.toggle("error", isError);
}

function setLoading(loading) {
  isLoading = loading;
  searchBtn.disabled = loading;
  locationBtn.disabled = loading;
  searchBtn.textContent = loading ? "Loading..." : "Search";
  if (loading) showStatus("Loading...");
}

function renderCityButtons() {
  citySelector.innerHTML = "";
  QUICK_CITIES.forEach((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-btn";
    button.textContent = city;
    const isActive = currentWeather !== null && currentWeather.city.startsWith(city);
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    button.disabled = isLoading;
    button.addEventListener("click", () => loadCity(city));
    citySelector.appendChild(button);
  });
}

// Render the 7-day forecast cards with a loop (same approach as Week 2).
function renderForecast() {
  forecastRow.innerHTML = "";
  currentWeather.forecast.forEach((day) => {
    const card = document.createElement("article");
    card.className = "forecast-card";
    card.innerHTML = `
      <p class="day">${day.day}</p>
      <span class="icon" aria-hidden="true">${day.icon}</span>
      <p class="forecast-condition">${day.condition}</p>
      <p class="temps"><strong>${formatTemp(day.max)}</strong> / ${formatTemp(day.min)}</p>`;
    forecastRow.appendChild(card);
  });
}

function render() {
  if (!currentWeather) return;
  document.getElementById("city-name").textContent = currentWeather.city;
  document.getElementById("condition").textContent = currentWeather.condition;
  document.getElementById("current-icon").textContent = currentWeather.icon;
  document.getElementById("temperature").textContent = formatTemp(currentWeather.temperature);
  document.getElementById("feels-like").textContent = formatTemp(currentWeather.feelsLike);
  document.getElementById("humidity").textContent = `${currentWeather.humidity}%`;
  document.getElementById("wind").textContent = `${currentWeather.windSpeed} km/h`;
  renderCityButtons();
  renderForecast();
}

async function loadCity(city) {
  if (isLoading) return;
  setLoading(true);
  renderCityButtons();
  try {
    const place = await getCoordinates(city);
    if (!place) {
      showStatus(`City not found: "${city}". Check the spelling and try again.`, true);
      return;
    }
    const data = await getWeather(place.latitude, place.longitude);
    currentWeather = mapWeatherData(place, data);
    showStatus("");
    render();
  } catch (error) {
    console.error(error);
    showStatus("Could not load live weather. Check your internet connection and try again.", true);
  } finally {
    setLoading(false);
    if (!statusEl.classList.contains("error")) showStatus("");
    renderCityButtons();
  }
}

// Optional stretch: use the browser's location, skipping geocoding.
function loadMyLocation() {
  if (isLoading) return;
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported by this browser.", true);
    return;
  }
  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const data = await getWeather(latitude, longitude);
        currentWeather = mapWeatherData({ name: "My location", country: "" }, data);
        showStatus("");
        render();
      } catch (error) {
        console.error(error);
        showStatus("Could not load live weather. Check your internet connection and try again.", true);
      } finally {
        setLoading(false);
        if (!statusEl.classList.contains("error")) showStatus("");
        renderCityButtons();
      }
    },
    () => {
      setLoading(false);
      showStatus("Location permission was denied. Search for a city instead.", true);
      renderCityButtons();
    }
  );
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) loadCity(city);
});

locationBtn.addEventListener("click", loadMyLocation);

// °C / °F toggle — converts every displayed temperature, live data included.
document.querySelectorAll(".unit-btn").forEach((button) => {
  button.addEventListener("click", () => {
    unit = button.dataset.unit;
    document.querySelectorAll(".unit-btn").forEach((btn) => {
      const isActive = btn.dataset.unit === unit;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
    render();
  });
});

renderCityButtons();
loadCity("Kabul");
