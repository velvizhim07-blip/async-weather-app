
// Get HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

// Convert weather codes into readable conditions
function getWeatherCondition(code) {
    const conditions = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Foggy 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Moderate Drizzle 🌦️",
        55: "Heavy Drizzle 🌧️",
        61: "Rainy 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Snowy ❄️",
        73: "Moderate Snow ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌧️",
        81: "Moderate Rain Showers 🌧️",
        82: "Heavy Rain Showers 🌧️",
        95: "Thunderstorm ⛈️",
        96: "Thunderstorm with Hail ⛈️",
        99: "Heavy Thunderstorm ⛈️"
    };

    return conditions[code] || "Weather condition unavailable";
}

// Fetch weather information
async function getWeather() {

    const city = cityInput.value.trim();

    // Validate input
    if (!city) {
        message.textContent = "Please enter a city name.";
        weatherCard.hidden = true;
        return;
    }

    // Loading state
    message.textContent = "Loading weather data...";
    weatherCard.hidden = true;
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        console.log("Fetching city information...");

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city. Please try again.");
        }

        const geoData = await geoResponse.json();

        console.log("Geocoding data:", geoData);

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        const place = geoData.results[0];

        // Step 2: Fetch weather using coordinates
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`;

        console.log("Fetching weather information...");

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        console.log("Weather data:", weatherData);

        // Check weather data availability
        if (!weatherData.current) {
            throw new Error("Weather information is unavailable.");
        }

        const current = weatherData.current;

        // Step 3: Display weather information
        cityName.textContent = `${place.name}, ${place.country}`;

        temperature.textContent =
            `${current.temperature_2m}°C`;

        condition.textContent =
            getWeatherCondition(current.weather_code);

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        wind.textContent =
            `${current.wind_speed_10m} km/h`;

        // Success state
        weatherCard.hidden = false;
        message.textContent = "Weather updated successfully!";

    } catch (error) {

        // Error state
        console.error("Weather error:", error);

        message.textContent =
            error.message || "Something went wrong. Please try again.";

        weatherCard.hidden = true;

    } finally {

        // Restore button after success or failure
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Search button event
searchBtn.addEventListener("click", getWeather);

// Enter key event
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
