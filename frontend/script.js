async function fetchData(url){
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data;
    } catch (error) {
        console.log(`Something wrong... ${error.message}`);
    }
}

function getCountriesWithCapital(data) {
    const filteredData = data.filter(element => element.capitals && element.capitals.length > 0);
    const listedCapitals = filteredData.map(element => {
        return {
          country: element.name.common,
          capital: element.capitals[0],
        };
      });
  
    listedCapitals.sort((a, b) => a.capital.localeCompare(b.capital));
  
    return listedCapitals;
}

function renderCapitalsAndCountries(countries){
  const countriesList = document.getElementById('countries-list');
  
  countries.forEach((country, index) => {
    const countryStructure = `
      <li id="country-${index}"class="country-card">
        <h2 id='capital-${index}'>${country.capital}(${country.country})</h2>
      </li>
    `

    countriesList.insertAdjacentHTML('beforeend', countryStructure);
  });
}

async function buildUrl(apikey, capital) {
  const url = `http://api.weatherapi.com/v1/current.json?key=${apikey}&q=${capital}`;
  const currentCapitalWeatherData = await fetchData(url);

  return currentCapitalWeatherData;
}

function renderCapitalWeatherData(data) {
  const weatherDiv = document.getElementById('weatherdetails-container');
  weatherDiv.innerHTML = '';

  const weatherStructure = `
    <h1>${data.location.name}</h1>
    <p>${data.location.localtime}</p>
    <p>${data.current.cloud}%</p>
    <p>${data.current.temp_c}°C - ${data.current.condition.text}</p>
    <p>${data.current.temp_f}°F</p>
    <p>${data.current.wind_dir}</p>
    <p>${data.current.wind_kph}Km/H</p>
    <p>${data.current.uv}UV</p>
  `;

  weatherDiv.insertAdjacentHTML('beforeend', weatherStructure)
  console.log(data);
}

async function main() {
  const touristApi = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all`;
  const weatherApiKey = `f38f4f0beb9143a48b9160428252306`;
  const countries = await fetchData(touristApi);
  const capitalList = await getCountriesWithCapital(countries);

  renderCapitalsAndCountries(capitalList);

  const capitals = document.querySelectorAll("h2")

  capitals.forEach((capital) => {
    capital.addEventListener('click', async function (){
      const weatherData = await buildUrl(weatherApiKey, capital.innerText)
      renderCapitalWeatherData(weatherData);
    });
  })
}

window.addEventListener('load', main);
