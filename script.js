/* =========================================================
   WEATHERLY — vanilla JS
   Weather + Air Quality: Open-Meteo (free, no key)
   Images: Openverse (free, no key)
   ========================================================= */

const els = {
  searchForm: document.getElementById('searchForm'),
  cityInput: document.getElementById('cityInput'),
  suggestions: document.getElementById('suggestions'),
  locName: document.getElementById('locName'),
  locDate: document.getElementById('locDate'),
  humidity: document.getElementById('humidity'),
  pressure: document.getElementById('pressure'),
  wind: document.getElementById('wind'),
  uv: document.getElementById('uv'),
  visibility: document.getElementById('visibility'),
  rainChance: document.getElementById('rainChance'),
  currentIcon: document.getElementById('currentIcon'),
  currentTemp: document.getElementById('currentTemp'),
  feelsLike: document.getElementById('feelsLike'),
  currentDesc: document.getElementById('currentDesc'),
  hourlyScroll: document.getElementById('hourlyScroll'),
  dailyGrid: document.getElementById('dailyGrid'),
  sunArcWrap: document.getElementById('sunArcWrap'),
  sunStars: document.getElementById('sunStars'),
  sunPanelSub: document.getElementById('sunPanelSub'),
  arcPath: document.getElementById('arcPath'),
  sunMoving: document.getElementById('sunMoving'),
  sunriseEndpoint: document.getElementById('sunriseEndpoint'),
  sunsetEndpoint: document.getElementById('sunsetEndpoint'),
  sunriseTime: document.getElementById('sunriseTime'),
  noonTime: document.getElementById('noonTime'),
  sunsetTime: document.getElementById('sunsetTime'),
  aqiRing: document.getElementById('aqiRing'),
  aqiValue: document.getElementById('aqiValue'),
  aqiLevel: document.getElementById('aqiLevel'),
  aqiHeadline: document.getElementById('aqiHeadline'),
  pollutants: document.getElementById('pollutants'),
  healthImpact: document.getElementById('healthImpact'),
  hero: document.getElementById('hero'),
  dayModalOverlay: document.getElementById('dayModalOverlay'),
  dayModalClose: document.getElementById('dayModalClose'),
  modalIcon: document.getElementById('modalIcon'),
  modalDate: document.getElementById('modalDate'),
  modalDesc: document.getElementById('modalDesc'),
  modalHigh: document.getElementById('modalHigh'),
  modalLow: document.getElementById('modalLow'),
  modalRain: document.getElementById('modalRain'),
  modalUv: document.getElementById('modalUv'),
  modalSunrise: document.getElementById('modalSunrise'),
  modalSunset: document.getElementById('modalSunset'),
};

/* ---------- WMO weather code → condition family ---------- */
function codeToCondition(code) {
  if (code === 0 || code === 1) return { key: 'clear', label: 'Clear', icon: '☀️' };
  if (code === 2) return { key: 'clouds', label: 'Partly Cloudy', icon: '⛅' };
  if (code === 3) return { key: 'clouds', label: 'Overcast', icon: '☁️' };
  if ([45, 48].includes(code)) return { key: 'fog', label: 'Foggy', icon: '🌫️' };
  if ([51, 53, 55, 56, 57].includes(code)) return { key: 'drizzle', label: 'Drizzle', icon: '🌦️' };
  if ([61, 63, 65, 80, 81, 82].includes(code)) return { key: 'rain', label: 'Rainy', icon: '🌧️' };
  if ([66, 67].includes(code)) return { key: 'rain', label: 'Freezing Rain', icon: '🌧️' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { key: 'snow', label: 'Snowy', icon: '❄️' };
  if ([95, 96, 99].includes(code)) return { key: 'thunderstorm', label: 'Thunderstorm', icon: '⛈️' };
  return { key: 'clouds', label: 'Cloudy', icon: '☁️' };
}

/* ---------- Mountain / scenic-location detector ---------- */
const MOUNTAIN_HINTS = [
  'kashmir', 'hunza', 'skardu', 'murree', 'naran', 'swat', 'gilgit', 'chitral',
  'shimla', 'manali', 'ladakh', 'nathia gali', 'kalam', 'fairy meadows',
  'deosai', 'gulmarg', 'alps', 'rockies', 'himalaya', 'karakoram', 'valley'
];
function isScenicLocation(name) {
  const n = name.toLowerCase();
  return MOUNTAIN_HINTS.some(h => n.includes(h));
}

/* ---------- Curated image sets (locked, verified — no live search) -----
   Two archetypes: CITY (skyline/urban landscape) and MOUNTAIN (valley/peaks).
   Each has a correctly-matched image per condition + day/night, so the
   background always agrees with the actual weather and time of day. */
const CITY_IMAGES = {
  clear_day:          'https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=1600&q=60',
  clear_night:        'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&q=60',
  clouds_day:         'https://images.unsplash.com/photo-1495954380655-01a3c5265a93?w=1600&q=60',
  clouds_night:       'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=1600&q=60',
  rain_day:           'https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1600&q=60',
  rain_night:         'https://images.unsplash.com/photo-1428592953211-077101b2021b?w=1600&q=60',
  drizzle_day:        'https://images.unsplash.com/photo-1438449805896-28a666819a20?w=1600&q=60',
  drizzle_night:      'https://images.unsplash.com/photo-1428592953211-077101b2021b?w=1600&q=60',
  thunderstorm_day:   'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1600&q=60',
  thunderstorm_night: 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1600&q=60',
  snow_day:           'https://images.unsplash.com/photo-1516431883744-3ab2e5b0e4c8?w=1600&q=60',
  snow_night:         'https://images.unsplash.com/photo-1608889175123-8ee362201f81?w=1600&q=60',
  fog_day:            'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
  fog_night:          'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
};

const MOUNTAIN_IMAGES = {
  clear_day:          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=60',
  clear_night:        'https://images.unsplash.com/photo-1470813740244-df37b8c1edcb?w=1600&q=60',
  clouds_day:         'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1600&q=60',
  clouds_night:       'https://images.unsplash.com/photo-1419833173245-f59e1b93f9ee?w=1600&q=60',
  rain_day:           'https://images.unsplash.com/photo-1428592953211-077101b2021b?w=1600&q=60',
  rain_night:         'https://images.unsplash.com/photo-1428592953211-077101b2021b?w=1600&q=60',
  drizzle_day:        'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
  drizzle_night:      'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
  thunderstorm_day:   'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1600&q=60',
  thunderstorm_night: 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1600&q=60',
  snow_day:           'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=60',
  snow_night:         'https://images.unsplash.com/photo-1516431883744-3ab2e5b0e4c8?w=1600&q=60',
  fog_day:            'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
  fog_night:          'https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1600&q=60',
};

function setBackground(el, imageUrl) {
  const img = new Image();
  img.onload = () => {
    // preserve each section's existing gradient overlay, just swap the photo layer
    const current = getComputedStyle(el).backgroundImage;
    const gradientPart = current.split('url(')[0].replace(/,\s*$/, '');
    el.style.backgroundImage = `${gradientPart}, url("${imageUrl}")`;
  };
  img.onerror = () => {}; // keep existing background if this one fails to load
  img.src = imageUrl;
}

// Tries a real, city-specific photo first (so Lahore actually looks different
// from Karachi), and only falls back to the generic curated set if the live
// search comes back empty or fails — the background never breaks either way.
async function fetchCityImage(cityLabel, conditionKey, isDay) {
  try {
    const timeWord = isDay ? 'day' : 'night';
    const query = encodeURIComponent(`${cityLabel} skyline ${timeWord}`);
    const res = await fetch(`https://api.openverse.org/v1/images/?q=${query}&mature=false&page_size=8`);
    if (!res.ok) return null;
    const data = await res.json();
    const candidates = (data.results || []).filter(r => r.url && (r.width ?? 0) >= 1000);
    if (!candidates.length) return null;
    // Deterministic pick (by city+condition) so refreshing doesn't re-roll a
    // different photo for the same city and weather every time.
    const seed = [...cityLabel + conditionKey].reduce((a, c) => a + c.charCodeAt(0), 0);
    return candidates[seed % candidates.length].url;
  } catch (e) {
    return null;
  }
}

async function updateDynamicBackgrounds(locationName, conditionKey, isDay) {
  const fallbackKey = `${conditionKey}_${isDay ? 'day' : 'night'}`;
  const fallbackSet = isScenicLocation(locationName) ? MOUNTAIN_IMAGES : CITY_IMAGES;
  const fallbackUrl = fallbackSet[fallbackKey] || fallbackSet.clear_day;

  const cityOnly = locationName.split(',')[0].trim();
  const liveUrl = await fetchCityImage(cityOnly, conditionKey, isDay);
  setBackground(els.hero, liveUrl || fallbackUrl);
}

/* ---------- Geocoding ---------- */
async function geocodeCity(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=en&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  return data.results || [];
}

// Open-Meteo sometimes returns the same value for a city's name and its
// admin region (e.g. Islamabad's own admin1 is "Islamabad"), which used to
// render as "Islamabad, Islamabad". This drops duplicate parts (case/space
// insensitive) before joining, so every location shows a clean, non-repeated
// name — used everywhere a display name is built from a geocoding result.
function buildDisplayName(r) {
  const seen = new Set();
  const parts = [r.name, r.admin1, r.country].filter(Boolean).filter(p => {
    const key = p.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return parts.slice(0, 2).join(', ');
}

/* ---------- Reverse geocoding (for "use my current location") ---------- */
async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
    const data = await res.json();
    const a = data.address || {};
    const city = a.city || a.town || a.village || a.county || a.state;
    return [city, a.country].filter(Boolean).join(', ') || 'Your Location';
  } catch (e) {
    return 'Your Location';
  }
}

/* ---------- Geolocation, with real error feedback instead of failing silently ---------- */
function locateUser({ onSuccess, onFail }) {
  if (!navigator.geolocation) { onFail('unsupported'); return; }
  if (!window.isSecureContext) { onFail('insecure'); return; }
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const name = await reverseGeocode(latitude, longitude);
      onSuccess(latitude, longitude, name);
    },
    (err) => {
      // Desktops/laptops usually have no GPS chip, so enableHighAccuracy:true
      // forces the browser to wait on a GPS fix that never arrives and it
      // times out (err.code 3) even though normal WiFi/IP-based location
      // would have worked instantly. err.code 2 (POSITION_UNAVAILABLE) is
      // almost always the OS-level Location setting being switched off
      // rather than anything the page can control.
      if (err.code === err.PERMISSION_DENIED) onFail('denied');
      else if (err.code === err.POSITION_UNAVAILABLE) onFail('unavailable');
      else if (err.code === err.TIMEOUT) onFail('timeout');
      else onFail('unavailable');
    },
    { timeout: 15000, enableHighAccuracy: false, maximumAge: 5 * 60 * 1000 }
  );
}

function geoErrorMessage(reason) {
  switch (reason) {
    case 'insecure': return 'Location access needs a secure (https://) connection — open this page over HTTPS to use it.';
    case 'denied': return 'Location access was blocked. Allow location for this site in your browser settings, then try again.';
    case 'unsupported': return 'Your browser does not support location access.';
    case 'timeout': return 'Location request timed out. Check your internet connection and try again.';
    case 'unavailable': return 'Could not determine your location. Make sure Location is turned ON in your device/OS settings (Windows: Settings → Privacy & security → Location) and that Chrome is allowed to access it, then try again.';
    default: return 'Could not get your location right now — try searching for your city instead.';
  }
}

/* ---------- Main weather load ---------- */
async function loadWeather(lat, lon, displayName) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,visibility` +
    `&hourly=temperature_2m,precipitation_probability,weather_code,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max` +
    `&timezone=auto&forecast_days=14`;

  const res = await fetch(url);
  const data = await res.json();

  const cur = data.current;
  const cond = codeToCondition(cur.weather_code);
  const isDay = cur.is_day === 1;

  // Open-Meteo returns current.time / hourly.time as ISO strings in the
  // location's OWN local time (because we asked for timezone=auto). Comparing
  // them as plain strings — not `new Date(...)` — keeps "now" anchored to the
  // city's clock instead of silently using the visitor's browser timezone,
  // which is what made the hourly strip start from the wrong hour for any
  // city not in the same timezone as the browser.
  const currentHourStr = cur.time.slice(0, 13) + ':00';
  let nowIndex = data.hourly.time.findIndex(t => t >= currentHourStr);
  if (nowIndex === -1) nowIndex = 0;

  // ----- location + current card -----
  els.locName.textContent = displayName;
  els.locDate.textContent = new Date(cur.time).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  els.humidity.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
  els.pressure.textContent = `${Math.round(cur.surface_pressure)} hPa`;
  els.wind.textContent = `${Math.round(cur.wind_speed_10m)} km/h`;
  els.uv.textContent = data.daily.uv_index_max[0]?.toFixed(1) ?? '—';
  els.visibility.textContent = `${(cur.visibility / 1000).toFixed(0)} km`;
  els.rainChance.textContent = `${data.hourly.precipitation_probability[nowIndex] ?? 0}%`;
  els.currentIcon.textContent = cond.icon;
  els.currentTemp.textContent = `${Math.round(cur.temperature_2m)}°C`;
  els.feelsLike.textContent = `Feels like ${Math.round(cur.apparent_temperature)}°C`;
  els.currentDesc.textContent = cond.label;

  // ----- hourly forecast (full next 24 hours from now, in the CITY's time) -----
  els.hourlyScroll.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const idx = nowIndex + i;
    if (!data.hourly.time[idx]) break;
    const t = new Date(data.hourly.time[idx]);
    const hc = codeToCondition(data.hourly.weather_code[idx]);
    const card = document.createElement('div');
    card.className = 'hour-card' + (i === 0 ? ' now' : '');
    card.innerHTML = `
      <div class="hour-time">${i === 0 ? 'Now' : t.toLocaleTimeString('en-US', { hour: 'numeric' })}</div>
      <div class="hour-icon">${hc.icon}</div>
      <div class="hour-temp">${Math.round(data.hourly.temperature_2m[idx])}°</div>
      <div class="hour-rain">💧 ${data.hourly.precipitation_probability[idx] ?? 0}%</div>`;
    els.hourlyScroll.appendChild(card);
  }

  // ----- 10-day forecast -----
  els.dailyGrid.innerHTML = '';
  data.daily.time.forEach((dateStr, i) => {
    // dateStr is date-only ("2026-09-13"), which JS parses as UTC midnight —
    // for anyone west of UTC that converts back to the previous local day,
    // occasionally showing the wrong weekday. Forcing local midnight (no "Z")
    // keeps the calendar day exactly what the API said.
    const d = new Date(dateStr + 'T00:00:00');
    const dc = codeToCondition(data.daily.weather_code[i]);
    const card = document.createElement('div');
    card.className = 'day-card' + (i === 0 ? ' today' : '');
    card.innerHTML = `
      <div class="day-name">${i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
      <div class="day-icon">${dc.icon}</div>
      <div class="day-temps">${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°</div>
      <div class="day-rain">💧 ${data.daily.precipitation_probability_max[i] ?? 0}%</div>`;
    card.addEventListener('click', () => showDayDetail(data, i, d, dc));
    els.dailyGrid.appendChild(card);
  });

  // ----- sunrise / sunset arc (real, time-aware, animated) -----
  // Anchor "now" to the CITY's own clock, the same fix as the hourly strip:
  // sunrise/sunset are parsed from location-local strings, so comparing them
  // against a plain `new Date()` (the browser's instant) was wrong whenever
  // the city's timezone differs from the visitor's. This anchor lets
  // getCityNow() keep ticking forward in real time while staying on the
  // city's own clock.
  window.__cityTimeAnchor = {
    cityTimeAtFetch: new Date(cur.time).getTime(),
    realTimeAtFetch: Date.now(),
  };
  // Every fresh location load (not just the very first page load) needs to
  // snap instantly — otherwise the moving-sun's 50s transition and the
  // endpoints' 0.6s transition animate all the way from the PREVIOUS city's
  // position to the new one, which is what made the sun visibly wander
  // across the sky when switching cities.
  sunArcInitialized = false;
  updateSunArc(data);

  // ----- dynamic backgrounds -----
  updateDynamicBackgrounds(displayName, cond.key, isDay);

  // ----- air quality -----
  loadAirQuality(lat, lon);

  // keep the sun arc synced to the real clock while this city is open
  if (window.__sunTick) clearInterval(window.__sunTick);
  window.__sunTick = setInterval(() => updateSunArc(data), 60 * 1000);
}

/* ---------- Sunrise / sunset arc: real position + sky phase ---------- */
function initStars() {
  if (els.sunStars.childElementCount) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('span');
    s.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
    s.style.top = `${(Math.random() * 55 + 4).toFixed(1)}%`;
    s.style.animationDelay = `${(Math.random() * 3.2).toFixed(2)}s`;
    s.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);
    frag.appendChild(s);
  }
  els.sunStars.appendChild(frag);
}

function formatDuration(ms) {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

// Returns "now" on the currently loaded CITY's own clock (see the anchor set
// in loadWeather), not the visitor's browser clock — keeps ticking forward
// in real time between fetches so the moving sun and sky phase stay live.
function getCityNow() {
  const anchor = window.__cityTimeAnchor;
  if (!anchor) return new Date();
  const elapsedSinceFetch = Date.now() - anchor.realTimeAtFetch;
  return new Date(anchor.cityTimeAtFetch + elapsedSinceFetch);
}

// Tracks whether the sun arc has done its first paint yet. On that very
// first render we skip the transitions entirely so the arc + sun icon +
// sunrise/sunset endpoint markers all appear instantly in their correct
// spot, instead of animating in from their default/starting position.
// Every render after that (the 60s clock tick) keeps the smooth animated
// glide, same as before.
let sunArcInitialized = false;

function updateSunArc(data) {
  initStars();

  if (!sunArcInitialized) {
    els.arcPath.style.transition = 'none';
    els.sunMoving.style.transition = 'none';
    els.sunriseEndpoint.style.transition = 'none';
    els.sunsetEndpoint.style.transition = 'none';
  }

  const sunrise = new Date(data.daily.sunrise[0]);
  const sunset = new Date(data.daily.sunset[0]);
  const noon = new Date((sunrise.getTime() + sunset.getTime()) / 2);
  const now = getCityNow();

  els.sunriseTime.textContent = sunrise.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  els.sunsetTime.textContent = sunset.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  els.noonTime.textContent = noon.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  els.sunPanelSub.textContent = `Daylight: ${formatDuration(sunset - sunrise)}`;

  // A padded time domain (45 min either side) gives the chart breathing room,
  // same trick Apple's Weather app uses — sunrise/sunset sit a little inset
  // from the chart edges rather than pinned to them.
  const PAD_MS = 45 * 60 * 1000;
  const domainStart = sunrise.getTime() - PAD_MS;
  const domainEnd = sunset.getTime() + PAD_MS;
const pct = (t) => Math.min(92, Math.max(8, ((t - domainStart) / (domainEnd - domainStart)) * 100));
  const sunrisePct = pct(sunrise.getTime());
  const sunsetPct = pct(sunset.getTime());

  // Arc across a 1000x220 viewBox. Built from two eased cubic segments so the
  // curve stays flat right at the sunrise/sunset points (and at the peak) —
  // that flat run is what gives the endpoint icons room without the line
  // cutting through them, instead of a single steep quadratic curve.
  const x1 = sunrisePct * 10, x2 = sunsetPct * 10;
  const baseY = 165, peakX = 500, peakY = 25;
  const mid1 = (x1 + peakX) / 2;
  const mid2 = (peakX + x2) / 2;
  els.arcPath.setAttribute('d',
    `M ${x1} ${baseY} C ${mid1} ${baseY}, ${mid1} ${peakY}, ${peakX} ${peakY} ` +
    `C ${mid2} ${peakY}, ${mid2} ${baseY}, ${x2} ${baseY}`
  );

  els.sunriseEndpoint.style.left = `${sunrisePct}%`;
  els.sunsetEndpoint.style.left = `${sunsetPct}%`;

  // The real, moving sun: glides along the actual rendered path in step with
  // the clock, based on this location's real sunrise/sunset — visible only
  // while the sun is actually up, fading in/out at the horizon.
  const isDaytime = now >= sunrise && now <= sunset;
  if (isDaytime) {
    const timeProgress = Math.max(0, Math.min(1, (now - sunrise) / (sunset - sunrise)));
    const totalLen = els.arcPath.getTotalLength();
    const pt = els.arcPath.getPointAtLength(timeProgress * totalLen);
    els.sunMoving.setAttribute('transform', `translate(${pt.x},${pt.y})`);
    els.sunMoving.style.opacity = '1';
  } else {
    els.sunMoving.style.opacity = '0';
  }

  // Sky phase: dawn/dusk get a ~50 min golden window either side of the horizon
  const GOLDEN_MS = 50 * 60 * 1000;
  let phase;
  if (Math.abs(now - sunrise) <= GOLDEN_MS) phase = 'dawn';
  else if (Math.abs(now - sunset) <= GOLDEN_MS) phase = 'dusk';
  else if (isDaytime) phase = 'day';
  else phase = 'night';

  els.sunArcWrap.classList.remove('sky-day', 'sky-dawn', 'sky-dusk', 'sky-night');
  els.sunArcWrap.classList.add(`sky-${phase}`);

  if (!sunArcInitialized) {
    // Force a reflow so the browser actually registers transition:none
    // before we hand control back to CSS — otherwise it can coalesce the
    // "off" and "on" into one paint and the animation still sneaks in.
    void els.sunMoving.getBoundingClientRect();
    els.arcPath.style.transition = '';
    els.sunMoving.style.transition = '';
    els.sunriseEndpoint.style.transition = '';
    els.sunsetEndpoint.style.transition = '';
    sunArcInitialized = true;
  }
}

/* ---------- Air Quality ---------- */
async function loadAirQuality(lat, lon) {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide`;
    const res = await fetch(url);
    const data = await res.json();
    const c = data.current;
    const aqi = Math.round(c.us_aqi ?? 0);

    let level, color, headline, health;
    if (aqi <= 50) { level = 'Good'; color = '#2ecc71'; headline = 'Air quality is good.'; health = '✅ Low risk • Outdoor activities are safe!'; }
    else if (aqi <= 100) { level = 'Moderate'; color = '#f4d03f'; headline = 'Air quality is acceptable.'; health = '⚠️ Sensitive groups should limit prolonged exertion.'; }
    else if (aqi <= 150) { level = 'Unhealthy (Sensitive)'; color = '#e67e22'; headline = 'Sensitive groups may be affected.'; health = '⚠️ Consider reducing outdoor activity.'; }
    else if (aqi <= 200) { level = 'Unhealthy'; color = '#e74c3c'; headline = 'Air quality is unhealthy.'; health = '🚫 Limit outdoor activity.'; }
    else { level = 'Very Unhealthy'; color = '#8e44ad'; headline = 'Air quality is very unhealthy.'; health = '🚫 Avoid outdoor activity.'; }

    els.aqiValue.textContent = aqi;
    els.aqiLevel.textContent = level;
    els.aqiHeadline.innerHTML = `${headline}<br><span style="color:var(--text-muted);font-weight:400;font-size:0.85rem;">Based on current pollutant levels.</span>`;
    els.healthImpact.textContent = health;
    const deg = Math.min(aqi / 300, 1) * 360;
    els.aqiRing.style.background = `conic-gradient(${color} ${deg}deg, #eef3f9 ${deg}deg)`;

    const pollutants = [
      { label: 'PM2.5', value: c.pm2_5, unit: 'µg/m³', color: '#a3d977' },
      { label: 'PM10', value: c.pm10, unit: 'µg/m³', color: '#f4d03f' },
      { label: 'NO₂', value: c.nitrogen_dioxide, unit: 'µg/m³', color: '#9b59b6' },
      { label: 'SO₂', value: c.sulphur_dioxide, unit: 'µg/m³', color: '#8e44ad' },
    ];
    els.pollutants.innerHTML = pollutants.map(p =>
      `<div class="pollutant-row" style="--row-accent:${p.color}"><span class="dot" style="background:${p.color}"></span>${p.label} <strong style="margin-left:auto">${Math.round(p.value ?? 0)} ${p.unit}</strong></div>`
    ).join('');
  } catch (e) {
    els.aqiHeadline.textContent = 'Air quality data unavailable right now.';
  }
}

/* ---------- Day detail modal ---------- */
function showDayDetail(data, i, dateObj, cond) {
  const dayLabel = i === 0
    ? 'Today'
    : dateObj.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

  els.modalIcon.textContent = cond.icon;
  els.modalDate.textContent = dayLabel;
  els.modalDesc.textContent = cond.label;
  els.modalHigh.textContent = `${Math.round(data.daily.temperature_2m_max[i])}°C`;
  els.modalLow.textContent = `${Math.round(data.daily.temperature_2m_min[i])}°C`;
  els.modalRain.textContent = `${data.daily.precipitation_probability_max[i] ?? 0}%`;
  els.modalUv.textContent = data.daily.uv_index_max[i]?.toFixed(1) ?? '—';
  els.modalSunrise.textContent = new Date(data.daily.sunrise[i]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  els.modalSunset.textContent = new Date(data.daily.sunset[i]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  els.dayModalOverlay.classList.add('open');
}

function closeDayDetail() {
  els.dayModalOverlay.classList.remove('open');
}

els.dayModalClose.addEventListener('click', closeDayDetail);
els.dayModalOverlay.addEventListener('click', (e) => {
  if (e.target === els.dayModalOverlay) closeDayDetail();
});

/* ---------- Search handling ---------- */
async function handleSearch(name) {
  els.suggestions.innerHTML = '';
  const results = await geocodeCity(name);
  if (!results.length) return;
  const r = results[0];
  const display = buildDisplayName(r);
  loadWeather(r.latitude, r.longitude, display);
  saveLastCity(r.latitude, r.longitude, display);
}

els.searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = els.cityInput.value.trim();
  if (val) handleSearch(val);
});

function useMyLocation() {
  locateUser({
    onSuccess: (lat, lon, name) => {
      loadWeather(lat, lon, name);
      saveLastCity(lat, lon, name);
    },
    onFail: (reason) => alert(geoErrorMessage(reason)),
  });
}

function showLocateSuggestion() {
  els.suggestions.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'suggestion-item suggestion-locate';
  div.innerHTML = `<span class="suggestion-locate-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22s7-7.58 7-12.5A7 7 0 0 0 5 9.5C5 14.42 12 22 12 22z" fill="currentColor"/><circle cx="12" cy="9.5" r="2.5" fill="white"/></svg></span> Use my current location`;
  // The input's blur handler schedules the suggestion box to clear itself
  // after 200ms. On some browsers (especially mobile) that blur fires and
  // races with the click, sometimes wiping the button before its click
  // handler runs — so "use my location" silently does nothing and the
  // person is left back at the plain search box. Calling preventDefault()
  // on mousedown stops the browser from shifting focus (and firing blur)
  // in the first place, so the click always reaches useMyLocation().
  div.addEventListener('mousedown', (e) => e.preventDefault());
  div.addEventListener('click', () => {
    els.suggestions.innerHTML = '';
    els.cityInput.value = '';
    useMyLocation();
  });
  els.suggestions.appendChild(div);
}

els.cityInput.addEventListener('focus', () => {
  if (els.cityInput.value.trim().length < 2) showLocateSuggestion();
});

els.cityInput.addEventListener('blur', () => {
  setTimeout(() => { els.suggestions.innerHTML = ''; }, 200);
});

let debounceTimer;
els.cityInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  const val = els.cityInput.value.trim();
  if (val.length < 2) { els.suggestions.innerHTML = ''; return; }
  debounceTimer = setTimeout(async () => {
    const results = await geocodeCity(val);
    els.suggestions.innerHTML = '';
    results.slice(0, 5).forEach(r => {
      const div = document.createElement('div');
      div.className = 'suggestion-item';
      div.textContent = buildDisplayName(r) || [r.name, r.country].filter(Boolean).join(', ');
      div.addEventListener('click', () => {
        els.cityInput.value = r.name;
        els.suggestions.innerHTML = '';
        const display = buildDisplayName(r);
        loadWeather(r.latitude, r.longitude, display);
        saveLastCity(r.latitude, r.longitude, display);
      });
      els.suggestions.appendChild(div);
    });
  }, 350);
});

/* ---------- Remember last searched city ---------- */
function saveLastCity(lat, lon, name) {
  try {
    localStorage.setItem('weatherly_last_city', JSON.stringify({ lat, lon, name }));
  } catch (e) { /* ignore storage errors */ }
}
function getLastCity() {
  try {
    const raw = localStorage.getItem('weatherly_last_city');
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

/* ---------- Initial load: last searched city → geolocation → Islamabad ---------- */
function init() {
  const last = getLastCity();
  if (last) {
    loadWeather(last.lat, last.lon, last.name);
    return;
  }
  locateUser({
    onSuccess: (lat, lon, name) => loadWeather(lat, lon, name),
    onFail: () => loadWeather(33.6844, 73.0479, 'Islamabad, Pakistan'),
  });
}
init();