# Weather Dashboard — SkillMe Full Stack Weeks 1–2

Weather dashboard built with HTML, CSS and JavaScript for the SkillMe Full Stack Engineer internship.

**Live:** https://awaljanhematyar.github.io/skillme-weather-dashboard/

## Week 2 — Rendering Weather Data with JavaScript
- Weather for 4 Afghan cities (Kabul, Herat, Kandahar, Mazar-i-Sharif) stored in a JavaScript array of objects — each city has temperature, feels-like, condition, humidity, wind speed and a 5-day forecast
- City selector buttons generated from the data; selecting a city updates the city name, temperature, condition, feels-like, humidity, wind speed and forecast in the DOM
- 5-day forecast cards rendered dynamically with a JavaScript loop (`forEach`) — no hard-coded forecast cards in the HTML
- °C / °F toggle converts every displayed temperature (current, feels-like and all forecast highs/lows)
- Selected city button is highlighted with an active state (`aria-pressed` included)
- Sample mock data only, clearly labelled on the page — no weather API yet

## Week 1 — Layout
- Static dashboard layout: header, controls area, large current-weather card and forecast row
- Flexbox/Grid layout with CSS variables, calm colour palette, readable font sizes
- Responsive: forecast grid collapses on small screens
- No inline styles

## How to run
Open `index.html` in a browser, or serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000

Built by Awal Jan Hematyar.
