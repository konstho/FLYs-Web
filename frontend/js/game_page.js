const saveData = JSON.parse(sessionStorage.getItem('saveData'));
const userid = saveData['userid'];
console.log(userid);
let userScore = saveData['score'];
let currentIncorrect = saveData['current_incorrect'];
let totalIncorrect = saveData['total_incorrect'];
let totalGuesses = saveData['total_guesses'];
let airportIdent = saveData['airport_ident'];

async function getAirportInfo(userid) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_airport_info/${userid}`,
      {method: 'GET'});
  const airportData = await response.json();
  if (!response.ok) {
    alert(airportData['error_message']);
  } else if (response.ok) {
    return airportData;
  }
}

async function showOnGamePage(countryChoices, airportData) {
  try {
    const airportInfo = document.getElementById('airport-name');
    airportInfo.innerHTML = `Airport: ${airportData['airport']}`;
    document.getElementById('1').innerText = `${countryChoices[0]}`;
    document.getElementById('2').innerText = `${countryChoices[1]}`;
    document.getElementById('3').innerText = `${countryChoices[2]}`;
    document.getElementById('4').innerText = `${countryChoices[3]}`;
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

async function getNextAirport(userid) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_airport_info/${userid}`,
      {method: 'GET'});
  const nextAirportData = await response.json();
  if (!response.ok) {
    alert(nextAirportData['error_message']);
  } else if (response.ok) {
    return nextAirportData;
  }
}

async function fetchChoices(airportData) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_random_countries/${airportData['airport']}`);
  const countryChoices = await response.json();
  if (!response.ok) {
    alert(countryChoices['error_message']);
  } else if (response.ok) {
    return countryChoices;
  }
}

async function updateSaveState(userid) {
  const header = new Headers({'Content-Type': 'application/json'},
  );
  const data = {
    'score': userScore,
    'current_incorrect': currentIncorrect,
    'total_incorrect': totalIncorrect,
    'total_guesses': totalGuesses,
    'airport_ident': airportIdent,
  };
  const response = await fetch(
      `http://127.0.0.1:5000/update_save_state/${userid}`,
      {headers: header, method: 'PATCH', body: JSON.stringify(data)},
  );
  const result = await response.json();
  if (!response.ok) {
    alert(result['error_message']);
  }
}

function toggleSelect(element) {
  const answerButtons = document.querySelectorAll('.answer');
  answerButtons.forEach(function(btn) {
    btn.classList.remove('selected');
  });
  element.classList.add('selected');
}

async function confirmSelection(correctCountry) {
  const selectedAnswer = document.querySelector('.answer.selected');
  console.log('correctCountry', correctCountry);
  if (selectedAnswer) {
    totalGuesses++;
    console.log(selectedAnswer.textContent);
    if (selectedAnswer.textContent === correctCountry) {
      userScore++;
      currentIncorrect = 0;
      alert('User Score: ' + userScore);
      airportIdent = null;
      console.log(userid);
      const nextAirportData = await getNextAirport(userid);
    } else {
      totalIncorrect++;
      currentIncorrect++;
      alert('Wrong! User Score: ' + userScore);
    }
    const updatedSaveState = updateSaveState(userid);
    selectedAnswer.classList.remove('selected');
  } else {
    alert('Please select an answer');
  }
}

async function showHints(countryInfo) {
  const flagURL = countryInfo[0]['flags']['png'];
  const countryCapital = countryInfo[0]['capital'];
  if (currentIncorrect > 0) {
    await showCapitalHint(countryCapital);
    if (currentIncorrect > 1) {
      await showFlagHint(flagURL);
    }
  }
}

document.addEventListener('DOMContentLoaded', async function() {
  const airportData = await getAirportInfo(userid);
  const countryInfo = await getCountryInfo(airportData);
  const flagURL = countryInfo[0]['flags']['png'];
  const countryCapital = countryInfo[0]['capital'];
  const countryChoices = await fetchChoices(airportData);
  const correctCountry = countryChoices['correct_country'];
  console.log(correctCountry);
  await showOnGamePage(countryChoices, airportData);
  await showCapitalHint(countryCapital);
  await showFlagHint(flagURL);

  console.log(airportData);
  console.log(countryInfo);
  console.log(countryChoices);
  document.getElementById('confirmButton').addEventListener('click', () => {
    confirmSelection(correctCountry, flagURL, countryCapital);
  });
});

