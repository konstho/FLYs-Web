async function fetchRandomAirport() {
	try {
		const saveStateId = sessionStorage.getItem("saveStateId")
		const response = await fetch(`http://127.0.0.1:5000/get_random_airport/${saveStateId}`, {method: "GET"});
		const result = await response.json();
		if (!response.ok) {
			alert(result['error_message']);
		} else if (response.ok) {
			const airportInfo = document.getElementById('airport-name');
			airportInfo.innerHTML = 'Random Airport: ' + result['airport'];
		}
	} catch (error) {
		console.error(error);
		const airportInfo = document.getElementById('airport-name');
		airportInfo.innerHTML = 'Error fetching data';
	}
}

document.addEventListener('DOMContentLoaded', fetchRandomAirport);