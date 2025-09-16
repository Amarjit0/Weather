const input = document.querySelector('#cityinput');
const btn = document.querySelector('#add');
const city = document.querySelector('#cityoutput');
const description = document.querySelector('#description');
const temperature = document.querySelector('#temp');
const wind = document.querySelector('#wind');
const dateTime = document.querySelector('#datetime');
const weatherContainer = document.querySelector("#weather-container");
// const countryName = document.querySelector('#country-name');

const API_KEY = "3045dd712ffe6e702e3245525ac7fa38";

const kelvinToCelsius = (kelvin) => (kelvin - 273.15).toFixed(2);
const metersPerSecondToKmPerHour = (mps) => (mps * 3.6).toFixed(1);

const pad2 = (num) => String(num).padStart(2, '0');
const formatDate = (date) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;

  
  
fetch('./cities.json')
.then((response) => response.json())
.then((data) => {
  const cities = data.map(city => city.name);
  const datalist = document.querySelector('#cities');
  for (const city of cities) {
    const option = document.createElement('option');
    option.value = city;
    datalist.appendChild(option);
  }
});


btn.addEventListener('click', () => {
  const query = input.value.trim();
  if (!query) {
    alert('Please enter a city name');
    return;
  }

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${API_KEY}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (!data || !data.main || !data.weather || !data.wind) {
        throw new Error('Malformed API response');
      }
      city.innerHTML = `City: ${data.name}`;
      temperature.innerHTML = `Temperature: ${kelvinToCelsius(data.main.temp)} C`;
      description.innerHTML = `Conditions: ${data.weather[0].description}`;
      wind.innerHTML = `Wind Speed: ${metersPerSecondToKmPerHour(data.wind.speed)} km/h`;
      dateTime.innerHTML = `Date and Time: ${formatDate(new Date())}`;
    })
    .catch((error) => {
      console.error(error);
      alert('Unable to fetch weather. Check the city name and try again.');
    });
});



if ('geolocation' in navigator) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Request failed: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          if (!data || !data.main || !data.weather) {
            throw new Error('Malformed API response');
          }
          weatherContainer.innerHTML = `
        <h2>Weather in ${data.name}</h2>
        <p>Temperature: ${kelvinToCelsius(data.main.temp)}°C</p>
        <p>Humidity: ${data.main.humidity}%</p>
        <p>Description: ${data.weather[0].description}</p>
      `;
        })
        .catch((error) => console.error(error));
    },
    (error) => {
      console.warn('Geolocation error:', error.message);
    }
  );
} else {
  console.warn('Geolocation is not supported by this browser.');
}

