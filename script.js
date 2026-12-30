
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const weatherIcon = document.querySelector(".weather-icon");
const forecastContainer = document.querySelector(".forecast-container");


// 2. Weather code converter

function getWeatherInfo(code) {

    if (code === 0) {
        return { text: "Clear Sky", icon: "☀️" };
    }

    if (code === 1 || code === 2) {
        return { text: "Partly Cloudy", icon: "🌤️" };
    }

    if (code === 3) {
        return { text: "Cloudy", icon: "☁️" };
    }

    if ([45, 48].includes(code)) {
        return { text: "Foggy", icon: "🌫️" };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return { text: "Drizzle", icon: "🌦️" };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { text: "Rainy", icon: "🌧️" };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { text: "Snowy", icon: "❄️" };
    }

    if ([95, 96, 99].includes(code)) {
        return { text: "Thunderstorm", icon: "⛈️" };
    }

    return { text: "Unknown", icon: "🌡️" };
}


// 3. Search weather function

async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    searchBtn.disabled = true;
    searchBtn.innerText = "Searching...";

    try {

        // Find city coordinates

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("City not found! Please try another city.");
            return;
        }

        const place = geoData.results[0];

        const latitude = place.latitude;
        const longitude = place.longitude;


        // Get actual weather data

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();


        // Update current weather

        const current = weatherData.current;

        const weather = getWeatherInfo(current.weather_code);

        cityName.innerText = `${place.name}, ${place.country}`;

        temperature.innerText =
            `${Math.round(current.temperature_2m)}°C`;

        description.innerText = weather.text;

        weatherIcon.innerText = weather.icon;

        humidity.innerText =
            `${current.relative_humidity_2m}%`;

        wind.innerText =
            `${current.wind_speed_10m} km/h`;


        // Update five-day forecast

        const daily = weatherData.daily;

        forecastContainer.innerHTML = "";

        for (let i = 0; i < daily.time.length; i++) {

            const dayWeather = getWeatherInfo(daily.weather_code[i]);

            const date = new Date(
                daily.time[i] + "T00:00:00"
            );

            const dayName = date.toLocaleDateString(
                "en-US",
                { weekday: "long" }
            );

            const card = document.createElement("div");

            card.className = "forecast-card";

            card.innerHTML = `
                <h3>${dayName}</h3>

                <div>${dayWeather.icon}</div>

                <p>${Math.round(daily.temperature_2m_max[i])}°C</p>

                <p>${dayWeather.text}</p>

                <p>Low: ${Math.round(daily.temperature_2m_min[i])}°C</p>
            `;

            forecastContainer.appendChild(card);

        }

        console.log("Weather updated successfully!");

    }

    catch (error) {

        console.error("Weather Error:", error);

        alert("Something went wrong. Please check your internet connection and try again.");

    }

    finally {

        searchBtn.disabled = false;
        searchBtn.innerText = "Search 🔍";

    }

}


// 4. Search button event

searchBtn.addEventListener("click", searchWeather);


// 5. Search using Enter key

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// 6. Load Kolkata weather when website opens

cityInput.value = "Kolkata";

searchWeather();

// =================================
// CURRENT LOCATION DETECTION
// =================================

async function getMyLocation() {

    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    locationBtn.disabled = true;
    locationBtn.innerText = "Getting location...";

    navigator.geolocation.getCurrentPosition(

        async function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            try {

                const weatherURL =
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

                const response = await fetch(weatherURL);

                if (!response.ok) {
                    throw new Error("Weather request failed");
                }

                const data = await response.json();

                const current = data.current;

                const weather = getWeatherInfo(
                    current.weather_code
                );

                cityName.innerText = "Your Current Location";

                temperature.innerText =
                    `${Math.round(current.temperature_2m)}°C`;

                description.innerText = weather.text;

                weatherIcon.innerText = weather.icon;

                humidity.innerText =
                    `${current.relative_humidity_2m}%`;

                wind.innerText =
                    `${current.wind_speed_10m} km/h`;

                // Update forecast

                forecastContainer.innerHTML = "";

                for (let i = 0; i < data.daily.time.length; i++) {

                    const info = getWeatherInfo(
                        data.daily.weather_code[i]
                    );

                    const date = new Date(
                        data.daily.time[i] + "T00:00:00"
                    );

                    const day = date.toLocaleDateString(
                        "en-US",
                        { weekday: "long" }
                    );

                    const card = document.createElement("div");

                    card.className = "forecast-card";

                    card.innerHTML = `
                        <h3>${day}</h3>
                        <div>${info.icon}</div>
                        <p>${Math.round(data.daily.temperature_2m_max[i])}°C</p>
                        <p>${info.text}</p>
                        <p>Low: ${Math.round(data.daily.temperature_2m_min[i])}°C</p>
                    `;

                    forecastContainer.appendChild(card);
                }

            } catch (error) {

                console.error(error);

                alert("Unable to fetch local weather.");

            } finally {

                locationBtn.disabled = false;
                locationBtn.innerText = "📍 My Location";

            }

        },

        function(error) {

            alert("Location access denied or unavailable. Please allow location permission.");

            locationBtn.disabled = false;
            locationBtn.innerText = "📍 My Location";

            console.log(error.message);

        }

    );

}


// Location button event

locationBtn.addEventListener("click", getMyLocation);
