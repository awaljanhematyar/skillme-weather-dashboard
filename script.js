// SkillMe Week 2 — Rendering Weather Data with JavaScript
// Mock data only (no API). Temperatures are stored in Celsius.

const weatherData = [
  {
    city: "Kabul",
    temperature: 18,
    feelsLike: 16,
    condition: "Sunny and clear",
    icon: "☀️",
    humidity: 28,
    windSpeed: 12,
    forecast: [
      { day: "Fri", icon: "☀️", condition: "Sunny", max: 19, min: 5 },
      { day: "Sat", icon: "🌤️", condition: "Partly cloudy", max: 17, min: 4 },
      { day: "Sun", icon: "☁️", condition: "Cloudy", max: 15, min: 3 },
      { day: "Mon", icon: "🌦️", condition: "Light rain", max: 13, min: 2 },
      { day: "Tue", icon: "☀️", condition: "Sunny", max: 18, min: 4 },
    ],
  },
  {
    city: "Herat",
    temperature: 24,
    feelsLike: 25,
    condition: "Warm and windy",
    icon: "🌤️",
    humidity: 22,
    windSpeed: 26,
    forecast: [
      { day: "Fri", icon: "☀️", condition: "Sunny", max: 26, min: 11 },
      { day: "Sat", icon: "💨", condition: "Windy", max: 24, min: 10 },
      { day: "Sun", icon: "🌤️", condition: "Partly cloudy", max: 25, min: 12 },
      { day: "Mon", icon: "☀️", condition: "Sunny", max: 27, min: 13 },
      { day: "Tue", icon: "☁️", condition: "Cloudy", max: 23, min: 9 },
    ],
  },
  {
    city: "Kandahar",
    temperature: 29,
    feelsLike: 30,
    condition: "Hot and dry",
    icon: "☀️",
    humidity: 15,
    windSpeed: 14,
    forecast: [
      { day: "Fri", icon: "☀️", condition: "Sunny", max: 31, min: 14 },
      { day: "Sat", icon: "☀️", condition: "Sunny", max: 32, min: 15 },
      { day: "Sun", icon: "🌤️", condition: "Partly cloudy", max: 30, min: 14 },
      { day: "Mon", icon: "☀️", condition: "Sunny", max: 31, min: 16 },
      { day: "Tue", icon: "💨", condition: "Dusty wind", max: 28, min: 13 },
    ],
  },
  {
    city: "Mazar-i-Sharif",
    temperature: 21,
    feelsLike: 20,
    condition: "Mild with clouds",
    icon: "⛅",
    humidity: 35,
    windSpeed: 10,
    forecast: [
      { day: "Fri", icon: "⛅", condition: "Partly cloudy", max: 22, min: 9 },
      { day: "Sat", icon: "🌦️", condition: "Light rain", max: 19, min: 8 },
      { day: "Sun", icon: "☁️", condition: "Cloudy", max: 18, min: 7 },
      { day: "Mon", icon: "🌤️", condition: "Partly cloudy", max: 20, min: 8 },
      { day: "Tue", icon: "☀️", condition: "Sunny", max: 23, min: 10 },
    ],
  },
];

let selectedCity = weatherData[0];
let unit = "C"; // "C" or "F"

const citySelector = document.getElementById("city-selector");
const forecastRow = document.getElementById("forecast-row");

// Convert a Celsius value to the selected unit and format it.
function formatTemp(celsius) {
  const value = unit === "F" ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius);
  return `${value}°${unit}`;
}

// Build one button per city from the data.
function renderCityButtons() {
  citySelector.innerHTML = "";
  weatherData.forEach((entry) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-btn";
    button.textContent = entry.city;
    const isActive = entry.city === selectedCity.city;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    button.addEventListener("click", () => {
      selectedCity = entry;
      render();
    });
    citySelector.appendChild(button);
  });
}

// Render the 5-day forecast cards with a loop — no hard-coded cards in HTML.
function renderForecast() {
  forecastRow.innerHTML = "";
  selectedCity.forecast.forEach((day) => {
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

// Update every part of the page from the selected city's data.
function render() {
  document.getElementById("city-name").textContent = selectedCity.city;
  document.getElementById("condition").textContent = selectedCity.condition;
  document.getElementById("current-icon").textContent = selectedCity.icon;
  document.getElementById("temperature").textContent = formatTemp(selectedCity.temperature);
  document.getElementById("feels-like").textContent = formatTemp(selectedCity.feelsLike);
  document.getElementById("humidity").textContent = `${selectedCity.humidity}%`;
  document.getElementById("wind").textContent = `${selectedCity.windSpeed} km/h`;
  renderCityButtons();
  renderForecast();
}

// °C / °F toggle — converts every displayed temperature.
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

render();
