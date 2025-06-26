const countryBycca3 = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/by-cca3/`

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
      <li id="country-${index}"class="country-card">
        <h2 id='capital-${index}' data-cca3=${country.cca3}>${country.capital}(${country.country})</h2>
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
  <div class="weather-card">
    <div class="weather-header">
      <h1>${data.location.name}</h1>
      <p class="localtime">${data.location.localtime}</p>
    </div>
    <div class="weather-main">
      <img src="https:${data.current.condition.icon}" alt="${data.current.condition.text}">
      <div class="temperature-info">
        <p class="temp-c">${data.current.temp_c}°C</p>
        </div>
        </div>
        <div class="weather-details">
        <p><img class="icons" src=/icons/icon-03.svg> Cloud: <strong>${data.current.cloud}%</strong></p>
        <p><img class="icons" src=/icons/icon-01.svg> Wind: <strong>${data.current.wind_kph} km/h</strong> (${data.current.wind_dir})</p>
        <p><img class="icons" src=/icons/icon-02.svg> UV-index: <strong>${data.current.uv}</strong></p>
        <p class="condition">${data.current.condition.text}</p>
        <p class="temp-f">${data.current.temp_f}°F</p>
        </div>
        </div>
        `;
        
        weatherDiv.insertAdjacentHTML('beforeend', weatherStructure)
      }
      
function setupNavigationButtons(capitalList, weatherApiKey, renderCapitals) {
        const prevBtn = document.getElementById('prev');
        const nextBtn = document.getElementById('next'); 
        let currentCityIndex = 0;
        
        async function updateWeather() {
          const capital = capitalList[currentCityIndex].capital;
          const cca3 = capitalList[currentCityIndex].cca3;
          const data = await buildUrl(weatherApiKey, capital);
          await getCountryNeighbours(countryBycca3, cca3);
          await getCountriesCurrencies(countryBycca3, cca3);
    renderCapitals(data);
    updateButtons();
  }

  function updateButtons() {
    prevBtn.disabled = currentCityIndex === 0;
    nextBtn.disabled = currentCityIndex === capitalList.length - 1;
  }

  prevBtn.addEventListener('click', async () => {
    if (currentCityIndex > 0) {
      currentCityIndex--;
      await updateWeather();
    }
  });

  nextBtn.addEventListener('click', async () => {
    if (currentCityIndex < capitalList.length - 1) {
      currentCityIndex++;
      await updateWeather();
    }
  });

  updateWeather();

  return (index) => {
    currentCityIndex = index;
    updateWeather();
  }
}

async function getCountryNeighbours(url ,countrycca3) {
  const uniqueUrl = url + countrycca3;
  
  const data = await fetchData(uniqueUrl);
  const borders = data.borders;

  borders.forEach( async (border) => {
    const borderDetails = await fetchData(url + border);
    const capitalName = borderDetails.capitals[0];

    const neighboursContainer = document.getElementById('dropdown-div');

    const bordersStructure = `
    <a href=''>${capitalName}</a>
    `
    neighboursContainer.insertAdjacentHTML('beforeend', bordersStructure)
  })
}

async function getCountriesCurrencies(cc3Url, cc3) {
  const currenciesUrl = cc3Url + cc3;
  const data = await fetchData(currenciesUrl);
  const currencies = data.currencies;

  const currencyDiv = document.getElementById('currency-div');
  currencyDiv.innerHTML = '';

  for (const code in currencies) {
    const currency = currencies[code];
    const currencyHtml = `<a href="#">${code} – ${currency.name}</a>`;
    currencyDiv.insertAdjacentHTML('beforeend', currencyHtml);
  }
}

function buildCurrenciesUrl(apikey, clickedCurrencies, currencies) {
  const currenciesUrl = `https://api.freecurrencyapi.com/v1/historical?apikey=${apikey}&base_currency=${clickedCurrencies}&currencies=${currencies}`;
  return currenciesUrl;
}

function filterCapitals(capitalList, searchValue) {
  return capitalList.filter(item =>
    item.capital.toLowerCase().includes(searchValue.toLowerCase())
  );
}

async function main() {
  const searchInput = document.getElementById('search-input');
  const currenciesApi = `fca_live_JhXVlbdTUULjEF3aO9Gk2N2XAJwN40KzDTYYpXbC`;
  const touristApi = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all`;
  const weatherApiKey = `f38f4f0beb9143a48b9160428252306`;

  const countries = await fetchData(touristApi);
  const capitalList = await getCountriesWithCapital(countries);

  renderCapitalsAndCountries(capitalList);
  const setIndex = setupNavigationButtons(capitalList, weatherApiKey, renderCapitalWeatherData);

  const attachCapitalClickListeners = (list) => {
    const capitalElements = document.querySelectorAll('h2');
    capitalElements.forEach((capitalEl) => {
      capitalEl.addEventListener('click', () => {
        const selectedCapital = capitalEl.textContent.split("(")[0].trim();
        const foundIndex = capitalList.findIndex(obj => obj.capital === selectedCapital);
        if (foundIndex !== -1) {
          setIndex(foundIndex);
        }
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
