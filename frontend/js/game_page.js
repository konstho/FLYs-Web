const saveData = JSON.parse(sessionStorage.getItem('saveData'));
const userid = saveData['userid'];
console.log(userid);
let userScore = saveData['score'];
let currentIncorrect = saveData['current_incorrect'];
let totalIncorrect = saveData['total_incorrect'];
let totalGuesses = saveData['total_guesses'];
let airportIdent = saveData['airport_ident'];
let correctCountry;
let countryInfo;
let flagURL;
let countryCapital;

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
	flag.innerHTML = '';

	const img = document.createElement('img');
	img.src = `${flagURL}`;
	flag.appendChild(img);
}

async function showCapitalHint(countryCapital) {
	const capital = document.getElementById('capital');
	capital.innerHTML = '';
	const p = document.createElement('p');
	const node = document.createTextNode(countryCapital);
	p.appendChild(node);
	capital.appendChild(p);
}

async function getNextAirport(userid) {
	const response = await fetch(
			`http://127.0.0.1:5000/get_next_airport/${userid}`,
			{method: 'GET'});
	const nextAirportData = await response.json();
	if (!response.ok) {
		alert(nextAirportData['error_message']);
	} else if (response.ok) {
		return nextAirportData;
	}
}

async function getRandomCountries(airportData) {
	const response = await fetch(
			`http://127.0.0.1:5000/get_random_countries/${airportData['airport']}`);
	const countryChoices = await response.json();
	if (!response.ok) {
		alert(countryChoices['error_message']);
	} else if (response.ok) {
		return countryChoices;
	}
}

async function getNextRandomCountries(nextAirportData) {
	const response = await fetch(
			`http://127.0.0.1:5000/get_next_random_countries/${nextAirportData['airport']}`);
	const nextCountryChoices = await response.json();
	if (!response.ok) {
		alert(nextCountryChoices['error_message']);
	} else if (response.ok) {
		return nextCountryChoices;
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

async function confirmSelection() {
	const selectedAnswer = document.querySelector('.answer.selected');
	const nextAirportData = await getNextAirport(userid);
	const nextCountryInfo = await getCountryInfo(nextAirportData);
	const nextCountryChoices = await getNextRandomCountries(nextAirportData);
	const newCorrectCountry = nextCountryChoices['correct_country'];

	if (selectedAnswer) {
		totalGuesses++;

		if (selectedAnswer.textContent === correctCountry) {
			currentIncorrect = 0;
			userScore++;
			// alert('User Score: ' + userScore);
			airportIdent = null;

			document.getElementById('confirmButton').
					removeEventListener('click', () => {
						confirmSelection();
					});

			await showOnGamePage(nextCountryChoices, nextAirportData);

			document.getElementById('confirmButton').addEventListener('click', () => {
				confirmSelection();
			});
			correctCountry = newCorrectCountry;
			countryInfo = nextCountryInfo;

		} else if (selectedAnswer.textContent !== correctCountry) {
			totalIncorrect++;
			currentIncorrect++;

			flagURL = nextCountryInfo[0]['flags']['png'];
	    countryCapital = nextCountryInfo[0]['capital'];
			if (currentIncorrect > 0) {
				await showCapitalHint(countryCapital);
				if (currentIncorrect > 1) {
					await showFlagHint(flagURL);
				}
			}
			alert('Wrong! User Score: ' + userScore);
		}
		const updatedSaveState = await updateSaveState(userid);
		selectedAnswer.classList.remove('selected');
	} else {
		alert('Please select an answer');
	}
}

document.addEventListener('DOMContentLoaded', async function() {
	const airportData = await getAirportInfo(userid);
	countryInfo = await getCountryInfo(airportData);
	flagURL = countryInfo[0]['flags']['png'];
	countryCapital = countryInfo[0]['capital'];
	const countryChoices = await getRandomCountries(airportData);
	const correctCountry = countryChoices['correct_country'];

	await showOnGamePage(countryChoices, airportData);


	document.getElementById('confirmButton').addEventListener('click', () => {
		confirmSelection(correctCountry, countryInfo);
	});
});

