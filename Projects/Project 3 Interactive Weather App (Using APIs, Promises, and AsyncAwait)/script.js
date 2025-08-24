class WeatherApp {
    constructor() {
        this.baseUrl = 'https://wttr.in';
        this.initEventListeners();
    }

    initEventListeners() {
        const searchBtn = document.getElementById('searchBtn');
        const cityInput = document.getElementById('cityInput');

        searchBtn.addEventListener('click', () => this.searchWeather());
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchWeather();
            }
        });
    }

    async searchWeather() {
        const cityInput = document.getElementById('cityInput');
        const city = cityInput.value.trim();

        if (!city) {
            this.showError('Please enter a city name');
            return;
        }

        this.showLoading();
        this.hideError();
        this.hideWeatherCard();

        try {
            const weatherData = await this.fetchWeatherData(city);
            this.displayWeatherData(weatherData);
            this.hideLoading();
            this.showWeatherCard();
        } catch (error) {
            this.hideLoading();
            this.showError('City not found. Please check the spelling and try again.');
            console.error('Weather fetch error:', error);
        }
    }

    async fetchWeatherData(city) {
        const url = `${this.baseUrl}/${encodeURIComponent(city)}?format=j1`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data.current_condition || data.current_condition.length === 0) {
            throw new Error('City not found');
        }

        return data;
    }

    displayWeatherData(data) {
        const current = data.current_condition[0];
        const location = data.nearest_area[0];
        
        const temperature = document.getElementById('temperature');
        const cityName = document.getElementById('cityName');
        const weatherDescription = document.getElementById('weatherDescription');
        const humidity = document.getElementById('humidity');
        const windSpeed = document.getElementById('windSpeed');
        const visibility = document.getElementById('visibility');
        const feelsLike = document.getElementById('feelsLike');
        const weatherIcon = document.getElementById('weatherIcon');

        // Update weather information
        temperature.textContent = `${current.temp_C}°C`;
        cityName.textContent = `${location.areaName[0].value}, ${location.country[0].value}`;
        weatherDescription.textContent = current.weatherDesc[0].value;
        humidity.textContent = `${current.humidity}%`;
        windSpeed.textContent = `${current.windspeedKmph} km/h`;
        visibility.textContent = `${current.visibility} km`;
        feelsLike.textContent = `${current.FeelsLikeC}°C`;

        // Update weather icon based on weather description
        this.updateWeatherIcon(current.weatherDesc[0].value, weatherIcon);
    }

    updateWeatherIcon(weatherDescription, iconElement) {
        const desc = weatherDescription.toLowerCase();
        let iconClass = 'fas fa-cloud'; // default
        
        if (desc.includes('clear') || desc.includes('sunny')) {
            iconClass = 'fas fa-sun';
        } else if (desc.includes('cloud') || desc.includes('overcast')) {
            iconClass = 'fas fa-cloud';
        } else if (desc.includes('rain') || desc.includes('shower')) {
            iconClass = 'fas fa-cloud-rain';
        } else if (desc.includes('drizzle')) {
            iconClass = 'fas fa-cloud-drizzle';
        } else if (desc.includes('thunder') || desc.includes('storm')) {
            iconClass = 'fas fa-bolt';
        } else if (desc.includes('snow') || desc.includes('blizzard')) {
            iconClass = 'fas fa-snowflake';
        } else if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) {
            iconClass = 'fas fa-smog';
        }

        iconElement.innerHTML = `<i class="${iconClass}"></i>`;
    }

    showLoading() {
        document.getElementById('loading').classList.add('show');
    }

    hideLoading() {
        document.getElementById('loading').classList.remove('show');
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        errorText.textContent = message;
        errorMessage.classList.add('show');
    }

    hideError() {
        document.getElementById('errorMessage').classList.remove('show');
    }

    showWeatherCard() {
        document.getElementById('weatherCard').classList.add('show');
    }

    hideWeatherCard() {
        document.getElementById('weatherCard').classList.remove('show');
    }
}

// Initialize the weather app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WeatherApp();
});