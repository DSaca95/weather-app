const touristUrl = `https://jvvkjy8utk.execute-api.eu-central-1.amazonaws.com/tourist/api/countries/all`;


async function getApi(url){
    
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
  
    return filteredData;
}

async function main() {
  const countries = await getApi(touristUrl);
  const capitalList = await getCountriesWithCapital(countries);
  console.log(capitalList);
}

window.addEventListener('load', main)