# WeatherNow — SkillMe Full Stack Engineer Internship

A live weather dashboard built with HTML, CSS and JavaScript over four weeks for the SkillMe Full Stack Engineer internship.

**Live demo:** https://awaljanhematyar.github.io/skillme-weather-dashboard/

**Screenshot:** see the live demo above — it loads real weather for Kabul on open, with search, saved cities and the 7-day forecast visible on one page.

## Features

- Search any city in the world and see current weather plus a 7-day forecast
- **Saved cities (Week 4):** save favourite cities (name + coordinates) to `localStorage`; they persist across refresh, clicking a saved city loads its weather, each saved city can be removed, and duplicates are prevented
- **Loading skeletons (Week 4):** skeleton cards and title while weather is fetching
- **Friendly errors with retry (Week 4):** "City not found" and network-failure messages with a Retry button that re-runs the last request
- **Responsive polish (Week 4):** layout adapts for mobile (375px), tablet and desktop
- **Accessibility basics (Week 4):** semantic HTML, labelled search input, `aria-pressed` on toggles and saved cities, `aria-live` status and current-weather regions, visible focus outlines, keyboard-navigable search and saved list, sufficient colour contrast
- °C / °F toggle converts every displayed temperature
- Quick-city buttons for Kabul, Herat, Kandahar and Mazar-i-Sharif
- "Use my location" button using `navigator.geolocation`

## Tech stack

- HTML, CSS (Flexbox/Grid, CSS variables, media queries), vanilla JavaScript (`fetch` with `async/await`)
- [Open-Meteo](https://open-meteo.com/) geocoding and forecast APIs — free, no API key
- GitHub Pages for deployment

There is no separate backend and no API key in this project: Open-Meteo needs no key, so nothing secret is exposed in the frontend and the deployed page talks directly to the public API. That is stated honestly rather than claiming a backend that does not exist.

## API documentation (as used here)

1. Geocoding — city name to coordinates:
   `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json`
   A missing `results` field means the city was not found.
2. Forecast — coordinates to weather:
   `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`
   `weather_code` numbers are translated into readable conditions and icons in `script.js`.

## Setup

No build step and no dependencies. Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000

## Weekly progress

- Week 1 — Weather Dashboard layout with HTML & CSS
- Week 2 — Rendering weather data with JavaScript (mock data, city selector, °C/°F toggle)
- Week 3 — Live weather from the Open-Meteo API (search, loading and error states, geolocation)
- Week 4 — Saved cities with localStorage, loading skeletons, error retry, responsive and accessibility polish, deployed on GitHub Pages

Built by Awal Jan Hematyar.
