const userid = sessionStorage.getItem('userid');

let saveData;
let userScore;
let currentIncorrect;
let totalIncorrect;
let totalGuesses;
let airportIdent;
let airportData;
let correctCountry;
let countryInfo;
let flagURL;
let countryCapital;
let countryChoices;
let confirmSelectionInstance = null;

async function getSaveData() {
  const userid = sessionStorage.getItem('userid');
  if (!userid) {
    window.location.href = 'login.html';
  } else {
    const response = await fetch(
        `http://127.0.0.1:5000/save_state/by_userid/${userid}`,
        {method: 'GET'});
    return await response.json();
  }
}

async function getAirportInfo(userid) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_airport_info/${userid}`, {method: 'GET'});
  const airportData = await response.json();
  if (!response.ok) {
    alert(airportData['error_message']);
  } else if (response.ok) {
    return airportData;
  }
}

function handleConfirmSelection() {
  if (confirmSelectionInstance !== null) {
    document.getElementById('confirm-button').
        removeEventListener('click', confirmSelectionInstance);
  }
  confirmSelectionInstance = confirmSelection;
  document.getElementById('confirm-button').
      addEventListener('click', confirmSelectionInstance);

  document.getElementById('confirm-button').
      removeEventListener('click', handleConfirmSelection);
}

async function showOnGamePage(countryChoices, airportData, userScore) {
  try {
    const accuracy = ((userScore / totalGuesses) * 100);
    const formattedAccuracy = accuracy.toFixed(2);
    document.getElementById(
        'score-h1').innerText = `Score: ${userScore} Accuracy: ${formattedAccuracy}%`;
    document.getElementById("airport-name").innerText = `${airportData["airport"]}`;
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
      `https://restcountries.com/v3.1/name/${airportData["country"]}?fullText=true&fields=capital,flags`);
  const airportHints = await response.json();
  if (!response.ok) {
    alert(airportHints['error_message']);
  } else if (response.ok) {
    return airportHints;
  }
}

async function showFlagHint(flagURL) {
  const flag = document.getElementById('flag');
  flag.innerHTML = '';

  const img = document.createElement('img');
  img.src = `${flagURL}`;
  flag.appendChild(img);
}

async function showCapitalHint(countryCapital) {
  document.getElementById('hints-title').innerHTML = 'Hints: ';
  const capital = document.getElementById('capital');
  capital.innerHTML = '';
  const h4 = document.createElement('h4');
  const node = document.createTextNode(countryCapital);
  h4.appendChild(node);
  capital.appendChild(h4);
}

async function clearHints() {
  const flag = document.getElementById('flag');
  const capital = document.getElementById('capital');
  const hintsTitle = document.getElementById('hints-title');

  if (capital && capital.innerHTML) {
    capital.innerHTML = '';
  }
  if (flag && flag.innerHTML) {
    flag.innerHTML = '';
  }
  if (hintsTitle && hintsTitle.innerHTML) {
    hintsTitle.innerHTML = '';
  }
}

async function getNextAirport(userid) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_next_airport/${userid}`, {method: 'GET'});
  const nextAirportData = await response.json();
  if (!response.ok) {
    alert(nextAirportData['error_message']);
  } else if (response.ok) {
    return nextAirportData;
  }
}

async function getRandomCountries(airportData) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_random_countries/${encodeURIComponent(
          airportData['icao'])}`);
  const countryChoices = await response.json();
  if (!response.ok) {
    alert(countryChoices['error_message']);
  } else if (response.ok) {
    return countryChoices;
  }
}

async function getNextRandomCountries(nextAirportData) {
  const response = await fetch(
      `http://127.0.0.1:5000/get_next_random_countries/${encodeURIComponent(
          nextAirportData['icao'])}`);
  const nextCountryChoices = await response.json();
  if (!response.ok) {
    alert(nextCountryChoices['error_message']);
  } else if (response.ok) {
    return nextCountryChoices;
  }
}

async function updateSaveState(userid, airportIdent) {
  const header = new Headers({'Content-Type': 'application/json'});
  const data = {
    'score': userScore,
    'current_incorrect': currentIncorrect,
    'total_incorrect': totalIncorrect,
    'total_guesses': totalGuesses,
    'airport_ident': airportIdent,
  };
  const response = await fetch(
      `http://127.0.0.1:5000/update_save_state/${userid}`,
      {headers: header, method: 'PATCH', body: JSON.stringify(data)});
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

async function confirmSelection() {
  const selectedAnswer = document.querySelector('.answer.selected');

  if (selectedAnswer) {
    totalGuesses++;

    if (selectedAnswer.textContent === correctCountry) {
      userScore++;

      if (userScore === 100) {
        await exitToMainMenu();
        alert(
            'Congratulations, You reached a score of 100 therefore you won a million dollars');
      }

      currentIncorrect = 0;
      await clearHints();

      // alert('Correct!');

      airportIdent = null;

      const nextAirportData = await getNextAirport(userid);

      const nextCountryInfo = await getCountryInfo(nextAirportData);
      const nextCountryChoices = await getNextRandomCountries(nextAirportData);
      const newCorrectCountry = nextCountryChoices['correct_country'];

      await showOnGamePage(nextCountryChoices, nextAirportData, userScore,
          totalGuesses);

      document.getElementById('confirm-button').
          addEventListener('click', handleConfirmSelection);

      airportData = nextAirportData;
      airportIdent = nextAirportData['icao'];
      correctCountry = newCorrectCountry;
      countryInfo = nextCountryInfo;

    } else if (selectedAnswer.textContent !== correctCountry) {
      totalIncorrect++;
      currentIncorrect++;
      const currentCountryInfo = await getCountryInfo(airportData);
      flagURL = currentCountryInfo[0]['flags']['png'];
      countryCapital = currentCountryInfo[0]['capital'];
      if (currentIncorrect > 0) {
        await showCapitalHint(countryCapital);
        if (currentIncorrect > 1) {
          await showFlagHint(flagURL);
        }
      }
      // alert('Wrong!');
    }
    const updatedSaveState = await updateSaveState(userid, airportIdent);
    selectedAnswer.classList.remove('selected');
  } else {
    alert('Please select an answer');
  }
}

async function exitToMainMenu() {
  window.location.href = '../html/main_menu.html';
}

document.addEventListener('DOMContentLoaded', async function() {
  saveData = await getSaveData(userid);
  userScore = saveData['score'];
  currentIncorrect = saveData['current_incorrect'];
  totalIncorrect = saveData['total_incorrect'];
  totalGuesses = saveData['total_guesses'];
  airportIdent = saveData['airport_ident'];
  airportData = await getAirportInfo(userid);
  await updateSaveState(userid, airportData['icao']);
  countryInfo = await getCountryInfo(airportData);
  if (airportData['country'] === 'China') {
    flagURL = countryInfo[1]['flags']['png'];
    countryCapital = countryInfo[1]['capital'];
  } else {
    flagURL = countryInfo[0]['flags']['png'];
    countryCapital = countryInfo[0]['capital'];
  }

  countryChoices = await getRandomCountries(airportData);
  correctCountry = countryChoices['correct_country'];
  await showOnGamePage(countryChoices, airportData, userScore);
  if (currentIncorrect > 0) {
    await showCapitalHint(countryCapital);
    if (currentIncorrect > 1) {
      await showFlagHint(flagURL);
    }
  }
});

document.getElementById('confirm-button').
    addEventListener('click', confirmSelection);

document.getElementById('exit-button').
    addEventListener('click', exitToMainMenu);