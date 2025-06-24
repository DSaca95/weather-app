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
        <h2 id='capital-${index}'>${country.capital}</h2> -
        <h3>${country.country}</h3>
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

async function main() {
  const touristApi = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all`;
  const weatherApiKey = `f38f4f0beb9143a48b9160428252306`;

  const countries = await fetchData(touristApi);

  const capitalList = await getCountriesWithCapital(countries);
  renderCapitalsAndCountries(capitalList);

  const capitals = document.querySelectorAll("h2")

  capitals.forEach((capital) => {
    capital.addEventListener('click', async function (){
      await buildUrl(weatherApiKey, capital.innerText)
    });
  })
}

window.addEventListener('load', main);
