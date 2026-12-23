const forecast = [
  { day: "Wed", icon: "☀️", max: 18, min: 4 },
  { day: "Thu", icon: "🌤️", max: 17, min: 3 },
  { day: "Fri", icon: "☁️", max: 15, min: 2 },
  { day: "Sat", icon: "🌦️", max: 13, min: 1 },
  { day: "Sun", icon: "☀️", max: 16, min: 3 },
  { day: "Mon", icon: "🌤️", max: 18, min: 5 },
  { day: "Tue", icon: "☀️", max: 19, min: 6 },
];

const row = document.getElementById("forecast-row");
forecast.forEach((item) => {
  const card = document.createElement("article");
  card.className = "forecast-card";
  card.innerHTML = `<p class="day">${item.day}</p><span class="icon" aria-hidden="true">${item.icon}</span><p class="temps"><strong>${item.max}°C</strong> / ${item.min}°C</p>`;
  row.appendChild(card);
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = document.getElementById("city-input").value.trim();
  if (value) document.getElementById("city-name").textContent = value;
});
