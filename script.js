// Replace the string below with your OpenWeatherMap API key.
// Place your API key here: const API_KEY = 'YOUR_API_KEY_HERE';
const API_KEY = 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM refs
const refs = {
  searchInput: document.getElementById('searchInput'),
  searchBtn: document.getElementById('searchBtn'),
  themeToggle: document.getElementById('themeToggle'),
  loader: document.getElementById('loader'),
  error: document.getElementById('error'),
  weatherCard: document.getElementById('weatherCard'),
  city: document.getElementById('city'),
  country: document.getElementById('country'),
  temp: document.getElementById('temp'),
  feels: document.getElementById('feels'),
  condition: document.getElementById('condition'),
  weatherIcon: document.getElementById('weatherIcon'),
  humidity: document.getElementById('humidity'),
  wind: document.getElementById('wind'),
  pressure: document.getElementById('pressure'),
  visibility: document.getElementById('visibility'),
  sunrise: document.getElementById('sunrise'),
  sunset: document.getElementById('sunset'),
  datetime: document.getElementById('datetime')
};

// Utility: show/hide
const show = el => { el.classList.remove('hidden'); };
const hide = el => { el.classList.add('hidden'); };

const showLoading = () => { hide(refs.error); show(refs.loader); hide(refs.weatherCard); };
const hideLoading = () => { hide(refs.loader); };

const showError = (msg) => {
  refs.error.textContent = msg;
  show(refs.error);
  hide(refs.weatherCard);
};

// Format time for sunrise/sunset using timezone offset (seconds)
const formatLocalTime = (unixSeconds, timezone) => {
  const date = new Date((unixSeconds + timezone) * 1000);
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Convert meters to kilometers with one decimal
const metersToKm = m => (m/1000).toFixed(1);

// Build icon URL
const iconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

// Render weather data into DOM
const renderWeather = (data) => {
  const { name } = data;
  const { country, sunrise, sunset } = data.sys;
  const { temp, feels_like, humidity, pressure } = data.main;
  const { speed } = data.wind;
  const visibility = data.visibility; // meters
  const condition = data.weather[0].description;
  const icon = data.weather[0].icon;

  refs.city.textContent = name;
  refs.country.textContent = country;
  refs.temp.textContent = Math.round(temp);
  refs.feels.textContent = Math.round(feels_like);
  refs.condition.textContent = condition[0].toUpperCase() + condition.slice(1);
  refs.weatherIcon.src = iconUrl(icon);
  refs.weatherIcon.alt = condition;
  refs.humidity.textContent = humidity;
  refs.wind.textContent = speed;
  refs.pressure.textContent = pressure;
  refs.visibility.textContent = metersToKm(visibility);
  refs.sunrise.textContent = formatLocalTime(sunrise, data.timezone);
  refs.sunset.textContent = formatLocalTime(sunset, data.timezone);

  hide(refs.error);
  hideLoading();
  show(refs.weatherCard);
  refs.weatherCard.classList.add('show');
};

// Fetch weather using async/await
const fetchWeather = async (city) => {
  if(!city || !city.trim()){
    showError('Please enter a city name');
    return;
  }
  if(API_KEY === 'YOUR_API_KEY_HERE' || !API_KEY){
    showError('Please set your OpenWeatherMap API key in script.js');
    return;
  }

  showLoading();

  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

  try{
    const res = await fetch(url);
    if(!res.ok){
      if(res.status === 404) throw new Error('City not found');
      throw new Error('API error');
    }
    const data = await res.json();
    renderWeather(data);
    saveLastCity(city);
  }catch(err){
    hideLoading();
    if(err.message === 'City not found'){
      showError('City not found');
    } else if(err instanceof TypeError){
      showError('Network error. Please try again.');
    } else {
      showError(err.message || 'An error occurred');
    }
  }
};

// Save/Load last searched city
const saveLastCity = (city) => localStorage.setItem('lastCity', city);
const loadLastCity = () => localStorage.getItem('lastCity');

// Theme toggle
const applyTheme = (theme) => {
  const root = document.documentElement;
  if(theme === 'dark'){
    root.classList.add('dark');
    document.body.classList.add('dark');
    refs.themeToggle.textContent = '☀️';
    localStorage.setItem('theme','dark');
  } else {
    root.classList.remove('dark');
    document.body.classList.remove('dark');
    refs.themeToggle.textContent = '🌙';
    localStorage.setItem('theme','light');
  }
};

// Initialize app
const init = () => {
  // Events
  refs.searchBtn.addEventListener('click', () => fetchWeather(refs.searchInput.value));
  refs.searchInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') fetchWeather(refs.searchInput.value); });
  refs.themeToggle.addEventListener('click', () => applyTheme(localStorage.getItem('theme') === 'dark' ? 'light' : 'dark'));

  // Load theme
  const theme = localStorage.getItem('theme') || 'light';
  applyTheme(theme);

  // Load last city
  const last = loadLastCity();
  if(last){
    refs.searchInput.value = last;
    fetchWeather(last);
  }

  // Start datetime clock
  setInterval(() => {
    const now = new Date();
    refs.datetime.textContent = now.toLocaleString();
  }, 1000);
};

// Start
document.addEventListener('DOMContentLoaded', init);
