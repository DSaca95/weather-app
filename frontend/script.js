// APIkey SCREAMIN CASE

const currenciesApi = `fca_live_JhXVlbdTUULjEF3aO9Gk2N2XAJwN40KzDTYYpXbC`;
const touristApi = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all`;
const weatherApiKey = `f38f4f0beb9143a48b9160428252306`;
const countryBycca3 = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/by-cca3/`;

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
      cca3: element.cca3
    };
  });
  listedCapitals.sort((a, b) => a.capital.localeCompare(b.capital));
  return listedCapitals;
}

function renderCapitalsAndCountries(countries){
  const countriesList = document.getElementById('countries-list');
  countries.forEach((country, index) => {
    const countryStructure = `
    <li id="country-${index}" class="country-card">
    <h2 id='capital-${index}' data-cca3=${country.cca3}>${country.capital} (${country.country})</h2>
    </li>`;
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
  <div class="weather-card">
  <div class="weather-header">
  <h1 id="currentCity">${data.location.name}</h1>
  <div id="currency-list"></div>
  <p class="localtime">${data.location.localtime}</p>
  </div>
  <div class="weather-main">
  <div class="temperature-info">
  <p class="temp-c">${data.current.temp_c}°C</p>
  </div>
  <p class="condition"${data.current.condition.text}><img src="https:${data.current.condition.icon}" alt="${data.current.condition.text}">${data.current.condition.text}</p>
  <p class="temp-f">${data.current.temp_f}°F</p>
  </div>
  <div class="weather-details">
  <p id=cloud>Cloud: <strong>${data.current.cloud}%</strong></p>
  <p id=wind>Wind: <strong>${data.current.wind_kph} km/h</strong> (${data.current.wind_dir})</p>
  <p id=uv>UV-index: <strong>${data.current.uv}</strong></p>
  </div>
  </div>`;
  weatherDiv.insertAdjacentHTML('beforeend', weatherStructure);
}

async function updateWeather(country, capitalList) {
  const capital = country.capital;
  const cca3 = country.cca3;
  const data = await buildUrl(weatherApiKey, capital);
  renderCapitalWeatherData(data);
  await getCountryNeighbours(countryBycca3, cca3, capitalList);
  await getCountriesCurrencies(countryBycca3, cca3);
  updateButtons();
}

function setupNavigationButtons(capitalList, weatherApiKey, renderCapitals) {
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next'); 
  let currentCityIndex = 0;
  
  async function updateWeather() {
    const capital = capitalList[currentCityIndex].capital;
    const cca3 = capitalList[currentCityIndex].cca3;
    const data = await buildUrl(weatherApiKey, capital);
    renderCapitals(data);
    await getCountryNeighbours(countryBycca3, cca3, capitalList, setIndex);
    await getCountriesCurrencies(countryBycca3, cca3);
    updateButtons();
  } 
  
  function updateButtons() {
    
    const currentCity = document.getElementById('currentCity').innerText;

    currentCityIndex = capitalList.findIndex(obj => obj.capital === currentCity);


    prevBtn.disabled = currentCityIndex === 0;
    nextBtn.disabled = currentCityIndex === capitalList.length - 1;
  }
  
  prevBtn.addEventListener('click', async () => {

    const currentCity = document.getElementById('currentCity').innerText;


    if (currentCityIndex > 0) {
      currentCityIndex = capitalList.findIndex(obj => obj.capital === currentCity) - 1;
      await updateWeather();
    }
  });
  
  nextBtn.addEventListener('click', async () => {

    const currentCity = document.getElementById('currentCity').innerText;

    if (currentCityIndex < capitalList.length - 1) {
      currentCityIndex = capitalList.findIndex(obj => obj.capital === currentCity) + 1;
      await updateWeather();
    }
  });
  
  const setIndex = (index) => {
    currentCityIndex = index;
    updateWeather();
  };
  
  return setIndex;
}

async function getCountryNeighbours(url, countrycca3, capitalList) {
  const uniqueUrl = url + countrycca3;
  const data = await fetchData(uniqueUrl);
  const borders = data.borders;
  const neighboursContainer = document.getElementById('dropdown-div');
  neighboursContainer.innerHTML = '';
  
  for (const border of borders) {
    const borderDetails = await fetchData(url + border);
    const capitalName = borderDetails.capitals[0];
    const cca3 = borderDetails.cca3;
    
    const bordersElement = document.createElement('a');
    bordersElement.href = '#';
    bordersElement.innerText = capitalName;
    
    bordersElement.addEventListener('click', (event) => {
      event.preventDefault();
      const country = capitalList.find(item => item.cca3 === cca3);
      updateWeather(country, capitalList);
    });
    
    neighboursContainer.appendChild(bordersElement);
  }
}

async function getCountriesCurrencies(cc3Url, cc3) {
  const currenciesUrl = cc3Url + cc3;
  const data = await fetchData(currenciesUrl);
  const currencies = data.currencies;
  const currencyDiv = document.getElementById('currency-list');
  
  for (const code in currencies) {
    const currency = currencies[code];
    const currencyEl = document.createElement('p');
    currencyEl.textContent = `${code} – ${currency.name} (${currency.symbol})`;
    currencyDiv.appendChild(currencyEl);
  }
}

function buildCurrenciesUrl(apikey, clickedCurrencies, currencies) {
  return `https://api.freecurrencyapi.com/v1/historical?apikey=${apikey}&base_currency=${clickedCurrencies}&currencies=${currencies}`;
}

function filterCapitals(capitalList, searchValue) {
  return capitalList.filter(item =>
    item.capital.toLowerCase().includes(searchValue.toLowerCase())
  );
}

async function main() {
  const searchInput = document.getElementById('search-input');
  
  const countries = await fetchData(touristApi);
  const capitalList = await getCountriesWithCapital(countries);

  renderCapitalsAndCountries(capitalList);
  const setIndex = setupNavigationButtons(capitalList, weatherApiKey, renderCapitalWeatherData);
  setIndex(0);
  
  // kiszervezhető.
  const attachCapitalClickListeners = (list) => {
    const capitalElements = document.querySelectorAll('h2');
    capitalElements.forEach((capitalEl) => {
      capitalEl.addEventListener('click', () => {
        const selectedCapital = capitalEl.textContent.split("(")[0].trim();
        const country = list.find(obj => obj.capital === selectedCapital);
        updateWeather(country, capitalList)
      });
    });
  };

  attachCapitalClickListeners(capitalList);

  searchInput.addEventListener('input', () => {
    const searchValue = searchInput.value;
    const filtered = filterCapitals(capitalList, searchValue);
    const countriesList = document.getElementById('countries-list');
    countriesList.innerHTML = '';
    renderCapitalsAndCountries(filtered);
    attachCapitalClickListeners(filtered);
  });
}

window.addEventListener('load', main);