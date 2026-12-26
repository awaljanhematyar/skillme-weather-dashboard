// SkillMe Week 4 — Saved Cities, Responsive Polish & Deploy
// Live weather from Open-Meteo (geocoding + forecast, no API key),
// favourite cities persisted in localStorage, skeleton loading states,
// friendly errors with retry, and a °C/°F toggle.

const QUICK_CITIES = ["Kabul", "Herat", "Kandahar", "Mazar-i-Sharif"];
const STORAGE_KEY = "weathernow-saved-cities";

let currentPlace = null; // { name, country, latitude, longitude }
let currentWeather = null;
let unit = "C";
let isLoading = false;
let lastRequest = null; // function to re-run on Retry

const el = (id) => document.getElementById(id);
const citySelector = el("city-selector");
const forecastRow = el("forecast-row");
const statusEl = el("status");
const retryRow = el("retry-row");
const searchForm = el("search-form");
const cityInput = el("city-input");
const searchBtn = el("search-btn");
const locationBtn = el("location-btn");
const saveBtn = el("save-btn");
const savedList = el("saved-list");
const savedEmpty = el("saved-empty");
const currentCard = el("current-card");

// ---------- Saved cities (localStorage) ----------

function loadSavedCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((c) => c && c.name && isFinite(c.latitude) && isFinite(c.longitude)) : [];
  } catch {
    return [];
  }
}

function storeSavedCities(cities) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
}

function samePlace(a, b) {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}

function isSaved(place) {
  return loadSavedCities().some((c) => samePlace(c, place));
}

function saveCurrentCity() {
  if (!currentPlace) return;
  const cities = loadSavedCities();
  if (cities.some((c) => samePlace(c, currentPlace))) {
    showStatus(`${currentPlace.name} is already in your saved cities.`);
    return;
  }
  cities.push({
    name: currentPlace.name,
    country: currentPlace.country || "",
    latitude: currentPlace.latitude,
    longitude: currentPlace.longitude,
  });
  storeSavedCities(cities);
  renderSavedCities();
  showStatus(`Saved ${currentPlace.name}. It will still be here after refresh.`);
}

function removeSavedCity(place) {
  storeSavedCities(loadSavedCities().filter((c) => !samePlace(c, place)));
  renderSavedCities();
}

function renderSavedCities() {
  const cities = loadSavedCities();
  savedEmpty.hidden = cities.length > 0;
  savedList.innerHTML = "";
  cities.forEach((city) => {
    const item = document.createElement("li");
    item.className = "saved-item";

    const load = document.createElement("button");
    load.type = "button";
    load.className = "saved-load";
    load.textContent = city.country ? `${city.name}, ${city.country}` : city.name;
    const isActive = currentPlace !== null && samePlace(currentPlace, city);
    load.classList.toggle("active", isActive);
    load.setAttribute("aria-pressed", String(isActive));
    load.setAttribute("aria-label", `Load weather for ${load.textContent}`);
    load.disabled = isLoading;
    load.addEventListener("click", () => loadPlace(city));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "saved-remove";
    remove.textContent = "✕";
    remove.setAttribute("aria-label", `Remove ${city.name} from saved cities`);
    remove.addEventListener("click", () => removeSavedCity(city));

    item.append(load, remove);
    savedList.appendChild(item);
  });
  updateSaveButton();
}

function updateSaveButton() {
  if (!currentPlace) {
    saveBtn.disabled = true;
    saveBtn.textContent = "Save current city";
    return;
  }
  const saved = isSaved(currentPlace);
  saveBtn.disabled = isLoading || saved;
  saveBtn.textContent = saved ? `${currentPlace.name} saved ✓` : `Save ${currentPlace.name}`;
}

// ---------- Weather data (Open-Meteo) ----------

const CONDITIONS = {
  0: ["☀️", "Clear sky"], 1: ["🌤️", "Mainly clear"], 2: ["🌤️", "Partly cloudy"],
  3: ["☁️", "Overcast"], 45: ["🌫️", "Fog"], 48: ["🌫️", "Depositing rime fog"],
  51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌦️", "Dense drizzle"],
  56: ["🌦️", "Freezing drizzle"], 57: ["🌦️", "Freezing drizzle"],
  61: ["🌧️", "Light rain"], 63: ["🌧️", "Rain"], 65: ["🌧️", "Heavy rain"],
  66: ["🌧️", "Freezing rain"], 67: ["🌧️", "Freezing rain"],
  71: ["❄️", "Light snow"], 73: ["❄️", "Snow"], 75: ["❄️", "Heavy snow"], 77: ["❄️", "Snow grains"],
  80: ["🌦️", "Light rain showers"], 81: ["🌦️", "Rain showers"], 82: ["🌦️", "Violent rain showers"],
  85: ["🌨️", "Snow showers"], 86: ["🌨️", "Snow showers"],
  95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm with hail"], 99: ["⛈️", "Thunderstorm with hail"],
};
const conditionFor = (code) => CONDITIONS[code] || ["🌍", "Unknown conditions"];

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Geocoding request failed (${response.status})`);
  const data = await response.json();
  if (!data.results || data.results.length === 0) return null;
  const place = data.results[0];
  return { name: place.name, country: place.country || "", latitude: place.latitude, longitude: place.longitude };
}

async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude, longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "7",
    timezone: "auto",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
  return response.json();
}

function mapWeatherData(place, data) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const [icon, condition] = conditionFor(data.current.weather_code);
  return {
    city: place.country ? `${place.name}, ${place.country}` : place.name,
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    condition, icon,
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m),
    forecast: data.daily.time.map((date, i) => {
      const [dayIcon, dayCondition] = conditionFor(data.daily.weather_code[i]);
      return {
        day: dayNames[new Date(`${date}T12:00:00`).getDay()],
        icon: dayIcon, condition: dayCondition,
        max: data.daily.temperature_2m_max[i],
        min: data.daily.temperature_2m_min[i],
      };
    }),
  };
}

// ---------- Rendering & states ----------

const formatTemp = (celsius) =>
  `${unit === "F" ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius)}°${unit}`;

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.classList.toggle("error", isError);
  retryRow.hidden = !(isError && lastRequest);
}

function showSkeletons() {
  currentCard.setAttribute("aria-busy", "true");
  el("city-name").innerHTML = '<span class="skeleton skeleton-title" aria-hidden="true"></span>';
  el("condition").textContent = "Loading live weather…";
  el("temperature").textContent = "—";
  el("feels-like").textContent = "—";
  el("humidity").textContent = "—";
  el("wind").textContent = "—";
  forecastRow.innerHTML = "";
  for (let i = 0; i < 7; i += 1) {
    const card = document.createElement("div");
    card.className = "forecast-card skeleton-card";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = '<span class="skeleton skeleton-line"></span><span class="skeleton skeleton-icon"></span><span class="skeleton skeleton-line"></span>';
    forecastRow.appendChild(card);
  }
}

function setLoading(loading) {
  isLoading = loading;
  searchBtn.disabled = loading;
  locationBtn.disabled = loading;
  searchBtn.textContent = loading ? "Loading..." : "Search";
  if (loading) showSkeletons();
  renderCityButtons();
  renderSavedCities();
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
  currentCard.setAttribute("aria-busy", "false");
  el("city-name").textContent = currentWeather.city;
  el("condition").textContent = currentWeather.condition;
  el("current-icon").textContent = currentWeather.icon;
  el("temperature").textContent = formatTemp(currentWeather.temperature);
  el("feels-like").textContent = formatTemp(currentWeather.feelsLike);
  el("humidity").textContent = `${currentWeather.humidity}%`;
  el("wind").textContent = `${currentWeather.windSpeed} km/h`;
  renderCityButtons();
  renderForecast();
  renderSavedCities();
}

// ---------- Loading flows ----------

async function loadPlace(place) {
  if (isLoading) return;
  lastRequest = () => loadPlace(place);
  setLoading(true);
  try {
    const data = await getWeather(place.latitude, place.longitude);
    currentPlace = place;
    currentWeather = mapWeatherData(place, data);
    showStatus("");
    render();
  } catch (error) {
    console.error(error);
    currentCard.setAttribute("aria-busy", "false");
    if (currentWeather) render();
    showStatus("Could not load live weather. Check your internet connection and try again.", true);
  } finally {
    setLoading(false);
    if (!statusEl.classList.contains("error")) showStatus("");
    if (currentWeather) render();
  }
}

async function loadCity(city) {
  if (isLoading) return;
  lastRequest = () => loadCity(city);
  setLoading(true);
  try {
    const place = await getCoordinates(city);
    if (!place) {
      currentCard.setAttribute("aria-busy", "false");
      if (currentWeather) render();
      showStatus(`City not found: "${city}". Check the spelling and try again.`, true);
      return;
    }
    const data = await getWeather(place.latitude, place.longitude);
    currentPlace = place;
    currentWeather = mapWeatherData(place, data);
    showStatus("");
    render();
  } catch (error) {
    console.error(error);
    currentCard.setAttribute("aria-busy", "false");
    if (currentWeather) render();
    showStatus("Could not load live weather. Check your internet connection and try again.", true);
  } finally {
    setLoading(false);
    if (!statusEl.classList.contains("error")) showStatus("");
    if (currentWeather) render();
  }
}

function loadMyLocation() {
  if (isLoading) return;
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported by this browser.", true);
    return;
  }
  lastRequest = loadMyLocation;
  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const place = { name: "My location", country: "", latitude: position.coords.latitude, longitude: position.coords.longitude };
      try {
        const data = await getWeather(place.latitude, place.longitude);
        currentPlace = place;
        currentWeather = mapWeatherData(place, data);
        showStatus("");
        render();
      } catch (error) {
        console.error(error);
        currentCard.setAttribute("aria-busy", "false");
        if (currentWeather) render();
        showStatus("Could not load live weather. Check your internet connection and try again.", true);
      } finally {
        setLoading(false);
        if (!statusEl.classList.contains("error")) showStatus("");
        if (currentWeather) render();
      }
    },
    () => {
      setLoading(false);
      if (currentWeather) render();
      showStatus("Location permission was denied. Search for a city instead.", true);
    }
  );
}

// ---------- Events ----------

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) loadCity(city);
});
locationBtn.addEventListener("click", loadMyLocation);
saveBtn.addEventListener("click", saveCurrentCity);
el("retry-btn").addEventListener("click", () => { if (lastRequest) lastRequest(); });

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
renderSavedCities();
loadCity("Kabul");
