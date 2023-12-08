async function fetchRandomAirport() {
    try {
        const game_state_id = '/get_random_airport/<game_state_id>';
        const response = await fetch(`/get_random_airport/${game_state_id}`);
        const data = await response.json();

        if (data["airport"]) {
            const airportInfo = document.getElementById('airport-info');
            airportInfo.innerHTML = 'Random Airport: ' + data["airport"];
        } else {
            const airportInfo = document.getElementById('airport-info');
            airportInfo.innerHTML = 'No airport found for this game state ID';
        }
    } catch (error) {
        console.error(error);
        const airportInfo = document.getElementById('airport-info');
        airportInfo.innerHTML = 'Error fetching data';
    }
}

document.addEventListener('DOMContentLoaded', fetchRandomAirport);