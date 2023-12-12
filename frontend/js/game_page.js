async function fetchAirportData() {

  try {
    const saveData = JSON.parse(sessionStorage.getItem('saveData'));
    const response = await fetch(
        `http://127.0.0.1:5000/get_airport_info/${saveData['userid']}`,
        {method: 'GET'});
    const airportData = await response.json();
    if (!response.ok) {
      alert(airportData['error_message']);
    } else if (response.ok) {
      const airportInfo = document.getElementById('airport-name');
      airportInfo.innerHTML = `Airport: ${airportData['airport']}`;
      return airportData;
    }
  } catch (error) {
    console.error(error);
    const airportInfo = document.getElementById('airport-name');
    airportInfo.innerHTML = 'Error fetching data';
  }
}

async function getCountryInfo(airportData) {
  const response = await fetch(
      `https://restcountries.com/v3.1/name/${airportData['country']}`);
  const airportHints = await response.json();
  if (!response.ok) {
    alert(airportHints['error_message']);
  } else if (response.ok) {
    return airportHints;
  }
}

async function showFlagHint(flagURL) {
  const flag = document.getElementById('flag');
  const img = document.createElement('img');
  img.src = `${flagURL}`;
  flag.appendChild(img);
}

async function showCapitalHint(countryCapital) {
  const capital = document.getElementById('capital');
  const p = document.createElement('p');
  const node = document.createTextNode(countryCapital);
  p.appendChild(node);
  capital.appendChild(p);
}

function shuffleArray(countryChoices) {
    for (let i = countryChoices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [countryChoices[i],  countryChoices[j]] = [ countryChoices[j],  countryChoices[i]];
    }
    return  countryChoices;
}

function toggleSelect(element) {
  const answerButtons = document.querySelectorAll('.answer');
  answerButtons.forEach(function(btn) {
    btn.classList.remove('selected');
  });
  element.classList.add('selected');
}

async function fetchChoices(airportData) {
  const response = await fetch(`http://127.0.0.1:5000/get_random_countries/${airportData["airport"]}`)
  const countryChoices = await response.json();
  if (!response.ok) {
    alert(countryChoices['error_message'])
  } else if (response.ok) {
    return countryChoices
  }
}

function confirmSelection() {
  const selectedAnswer = document.querySelector('.answer.selected');

  if (selectedAnswer) {
    alert('Selected Answer: ' + selectedAnswer.textContent);
  } else {
    alert('Please select an answer.');
  }
}

document.addEventListener('DOMContentLoaded', async function() {
  const airportData = await fetchAirportData();
  const countryInfo = await getCountryInfo(airportData);
  const flagURL = countryInfo[0]['flags']['png'];
  const countryCapital = countryInfo[0]['capital'];
  const countryChoices = await fetchChoices(airportData)
  await showCapitalHint(countryCapital);
  await showFlagHint(flagURL);
  console.log(airportData)
  console.log(countryInfo);
  console.log(countryChoices)
});
