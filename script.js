// DOM Elements
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherResult = document.getElementById('weatherResult');

// AQI DOM Elements
const aqiContainer = document.getElementById('aqiContainer');
const aqiLoading = document.getElementById('aqiLoading');
const aqiError = document.getElementById('aqiError');
const aqiData = document.getElementById('aqiData');
const aqiValue = document.getElementById('aqiValue');
const aqiDescription = document.getElementById('aqiDescription');
const pm25Value = document.getElementById('pm25Value');
const pm10Value = document.getElementById('pm10Value');
const ozoneValue = document.getElementById('ozoneValue');
const no2Value = document.getElementById('no2Value');

// Forecast DOM Elements
const forecastContainer = document.getElementById('forecastContainer');
const forecastLoading = document.getElementById('forecastLoading');
const forecastError = document.getElementById('forecastError');
const forecastData = document.getElementById('forecastData');
const forecastDays = document.getElementById('forecastDays');
const todayMinTemp = document.getElementById('todayMinTemp');
const todayMaxTemp = document.getElementById('todayMaxTemp');
const todayAvgTemp = document.getElementById('todayAvgTemp');

// Weather data elements
const cityName = document.getElementById('cityName');
const currentTemp = document.getElementById('currentTemp');
const weatherDesc = document.getElementById('weatherDesc');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const updateTime = document.getElementById('updateTime');

// Event listeners
weatherForm.addEventListener('submit', handleFormSubmit);

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const city = cityInput.value.trim();
    if (!city) return;

    getWeatherData(city);
}

// Fetch weather data from wttr.in
async function getWeatherData(city) {
    try {
        // Show loading state
        showLoading();

        // Make request to wttr.in API (no API key required)
        const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);

        if (!response.ok) {
            throw new Error('City not found');
        }

        const data = await response.json();
        displayWeatherData(data, city);

    } catch (err) {
        console.error('Error fetching weather data:', err);
        showError();
    }
}

// Display weather data in the UI
function displayWeatherData(data, city) {
    // Hide loading and error states
    hideLoading();
    hideError();

    // Extract current weather data
    const current = data.current_condition[0];
    const location = data.nearest_area[0];

    // Update UI elements
    cityName.textContent = `${location.areaName[0].value}, ${location.region[0].value}, ${location.country[0].value}`;

    // Temperature conversion (Celsius to Fahrenheit if needed)
    const tempC = current.temp_C;
    const feelsLikeC = current.FeelsLikeC;

    currentTemp.textContent = `${tempC}°C`;
    feelsLike.textContent = `${feelsLikeC}°C`;
    weatherDesc.textContent = current.weatherDesc[0].value;
    humidity.textContent = `${current.humidity}%`;
    pressure.textContent = `${current.pressure} hPa`;

    // Wind speed conversion (km/h to mph if needed)
    const windKmh = current.windspeedKmph;
    windSpeed.textContent = `${windKmh} km/h`;

    // Update timestamp
    const now = new Date();
    updateTime.textContent = now.toLocaleString();

    // Show weather result
    showWeatherResult();

    // Fetch AQI data using coordinates from wttr.in response
    const latitude = location.latitude;
    const longitude = location.longitude;

    if (latitude && longitude) {
        getAQIData(latitude, longitude);
    } else {
        showAQIError();
    }

    // Show forecast loading state and display forecast data
    showForecastLoading();
    displayForecastData(data);
}

// Show loading state
function showLoading() {
    loading.style.display = 'block';
    error.style.display = 'none';
    weatherResult.style.display = 'none';
}

// Hide loading state
function hideLoading() {
    loading.style.display = 'none';
}

// Show error state
function showError() {
    hideLoading();
    error.style.display = 'block';
    weatherResult.style.display = 'none';
}

// Hide error state
function hideError() {
    error.style.display = 'none';
}

// Show weather result
function showWeatherResult() {
    weatherResult.style.display = 'block';
}

// AQI Functions
// Fetch AQI data from Open-Meteo API
async function getAQIData(latitude, longitude) {
    try {
        showAQILoading();

        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,nitrogen_dioxide,ozone&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('AQI data not available');
        }

        const data = await response.json();
        displayAQIData(data);

    } catch (err) {
        console.error('Error fetching AQI data:', err);
        showAQIError();
    }
}

// Display AQI data in the UI
function displayAQIData(data) {
    // Hide loading and error states
    hideAQILoading();
    hideAQIError();

    if (!data.current) {
        showAQIError();
        return;
    }

    const current = data.current;
    const aqi = Math.max(
        current.pm2_5 || 0,
        current.pm10 || 0,
        current.nitrogen_dioxide || 0,
        current.ozone || 0
    );

    // Calculate AQI category (simplified calculation)
    const aqiCategory = getAQICategory(aqi);

    // Update UI elements
    aqiValue.textContent = Math.round(aqi);
    aqiDescription.textContent = aqiCategory.description;

    // Add color class for AQI value
    aqiValue.className = `aqi-${aqiCategory.className}`;

    // Update pollutant values
    pm25Value.textContent = current.pm2_5 ? current.pm2_5.toFixed(1) : '-';
    pm10Value.textContent = current.pm10 ? current.pm10.toFixed(1) : '-';
    ozoneValue.textContent = current.ozone ? current.ozone.toFixed(1) : '-';
    no2Value.textContent = current.nitrogen_dioxide ? current.nitrogen_dioxide.toFixed(1) : '-';

    // Show AQI data
    showAQIData();
}

// Get AQI category based on pollutant levels
function getAQICategory(aqi) {
    if (aqi <= 10) {
        return { description: 'Excellent', className: 'excellent' };
    } else if (aqi <= 20) {
        return { description: 'Good', className: 'good' };
    } else if (aqi <= 25) {
        return { description: 'Fair', className: 'moderate' };
    } else if (aqi <= 50) {
        return { description: 'Moderate', className: 'moderate' };
    } else if (aqi <= 75) {
        return { description: 'Poor', className: 'poor' };
    } else if (aqi <= 800) {
        return { description: 'Very Poor', className: 'very-poor' };
    } else {
        return { description: 'Hazardous', className: 'hazardous' };
    }
}

// Show AQI loading state
function showAQILoading() {
    aqiLoading.style.display = 'block';
    aqiError.style.display = 'none';
    aqiData.style.display = 'none';
}

// Hide AQI loading state
function hideAQILoading() {
    aqiLoading.style.display = 'none';
}

// Show AQI error state
function showAQIError() {
    hideAQILoading();
    aqiError.style.display = 'block';
    aqiData.style.display = 'none';
}

// Hide AQI error state
function hideAQIError() {
    aqiError.style.display = 'none';
}

// Show AQI data
function showAQIData() {
    aqiData.style.display = 'block';
}

// Forecast Functions
// Calculate today's temperature range from hourly data
function calculateTodayTempRange(hourlyData) {
    if (!hourlyData || hourlyData.length === 0) {
        return { min: null, max: null, avg: null };
    }

    const temperatures = hourlyData.map(hour => parseFloat(hour.tempC));
    const min = Math.min(...temperatures);
    const max = Math.max(...temperatures);
    const avg = Math.round(temperatures.reduce((sum, temp) => sum + temp, 0) / temperatures.length);

    return { min, max, avg };
}

// Display forecast data in the UI
function displayForecastData(data) {
    // Hide loading and error states
    hideForecastLoading();
    hideForecastError();

    if (!data.weather || data.weather.length === 0) {
        showForecastError();
        return;
    }

    const todayData = data.weather[0];
    const forecastDataArray = data.weather.slice(1); // Skip today, show next 2 days

    // Calculate today's temperature range from hourly data
    const todayRange = calculateTodayTempRange(todayData.hourly);

    // Update today's forecast
    if (todayRange.min !== null) {
        todayMinTemp.textContent = todayRange.min;
        todayMaxTemp.textContent = todayRange.max;
        todayAvgTemp.textContent = todayRange.avg;
    }

    // Clear previous forecast days
    forecastDays.innerHTML = '';

    // Add forecast days (next 2 days)
    forecastDataArray.forEach(day => {
        const forecastDayElement = createForecastDayElement(day);
        forecastDays.appendChild(forecastDayElement);
    });

    // Show forecast data
    showForecastData();
}

// Create a forecast day element
function createForecastDayElement(dayData) {
    const dayElement = document.createElement('div');
    dayElement.className = 'forecast-day';

    const date = new Date(dayData.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    dayElement.innerHTML = `
        <div class="forecast-day-date">${dayName}<br>${monthDay}</div>
        <div class="forecast-day-temp">${dayData.mintempC}°C - ${dayData.maxtempC}°C</div>
        <div class="forecast-day-avg">Avg: ${dayData.avgtempC}°C</div>
    `;

    return dayElement;
}

// Show forecast loading state
function showForecastLoading() {
    forecastLoading.style.display = 'block';
    forecastError.style.display = 'none';
    forecastData.style.display = 'none';
}

// Hide forecast loading state
function hideForecastLoading() {
    forecastLoading.style.display = 'none';
}

// Show forecast error state
function showForecastError() {
    hideForecastLoading();
    forecastError.style.display = 'block';
    forecastData.style.display = 'none';
}

// Hide forecast error state
function hideForecastError() {
    forecastError.style.display = 'none';
}

// Show forecast data
function showForecastData() {
    forecastData.style.display = 'block';
}

// Add some additional functionality
function getCurrentLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                // wttr.in supports coordinates
                getWeatherData(`${lat},${lon}`);
            },
            (err) => {
                console.log('Geolocation error:', err);
                alert('Unable to get your location. Please enter a city name manually.');
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

// Enhanced geolocation function that also fetches AQI
function getCurrentLocationWeatherWithAQI() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                // Show weather data immediately
                getWeatherData(`${lat},${lon}`);

                // Also fetch AQI data directly
                getAQIData(lat, lon);
            },
            (err) => {
                console.log('Geolocation error:', err);
                alert('Unable to get your location. Please enter a city name manually.');
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

// Fetch weather and forecast data by coordinates
function getWeatherDataByCoordinates(lat, lon) {
    // wttr.in supports coordinates format like "51.5,-0.1"
    getWeatherData(`${lat},${lon}`);
}

// Optional: Add a "Use Current Location" button functionality
// You can uncomment the following lines to add this feature

/*
const locationBtn = document.createElement('button');
locationBtn.textContent = '📍 Use Current Location';
locationBtn.className = 'location-btn';
locationBtn.addEventListener('click', getCurrentLocationWeather);

const inputGroup = document.querySelector('.input-group');
inputGroup.appendChild(locationBtn);
*/

// Add some keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Press Enter to search
    if (e.key === 'Enter' && document.activeElement === cityInput) {
        weatherForm.dispatchEvent(new Event('submit'));
    }

    // Press Escape to clear
    if (e.key === 'Escape') {
        cityInput.value = '';
        hideError();
        hideLoading();
        hideAQIError();
        hideAQILoading();
        hideForecastError();
        hideForecastLoading();
        weatherResult.style.display = 'none';
        aqiData.style.display = 'none';
        forecastData.style.display = 'none';
    }
});

// Default city and auto-load functionality
// The app automatically loads Boston, Massachusetts USA weather on startup
// Users can still search for other cities by typing in the input field
const DEFAULT_CITY = "Boston, Massachusetts USA";

// Auto-load Boston weather when page loads
window.addEventListener('load', () => {
    // Pre-populate the input field with Boston
    cityInput.value = DEFAULT_CITY;

    // Auto-focus on input
    cityInput.focus();

    // Automatically load Boston weather data
    setTimeout(() => {
        getWeatherData(DEFAULT_CITY);
    }, 500); // Small delay to ensure DOM is fully loaded
});
