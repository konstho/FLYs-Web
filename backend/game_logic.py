import backend.game_state as data
from backend.continent_name import get_continent_hint
from backend.database import Database

db = Database()


def get_random_airport(game_state_id):
    """Gets random airport from flight_game database"""
    airport_query = f"SELECT ident FROM airport WHERE type = 'large_airport' AND ident NOT IN (SELECT airport_ident FROM selected_airports where game_state_id = '{game_state_id}') ORDER BY RAND() LIMIT 1"
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(airport_query)
    airport = cursor.fetchone()
    return airport[0] if airport else None


def get_random_countries(right_country):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute("SELECT name FROM country where name != %s ORDER BY RAND() limit 3", (right_country,))
    countries = cursor.fetchall()
    return countries if countries else None


def get_airport_name(airport):
    """Fetches airports name from database using ident"""
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute("SELECT name FROM airport where ident = %s", (airport,))
    airport_name = cursor.fetchone()
    return airport_name[0] if airport_name else None


def get_airport_country(airport_name):
    """Gets country name for a chosen airport from the database"""
    country_query = f"SELECT country.name FROM country, airport WHERE airport.iso_country = country.iso_country AND airport.name = '{airport_name}'"
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(country_query)
    country = cursor.fetchone()
    return country[0] if country else None


def get_municipality_hint(airport_name):
    """Provides municipality hint"""
    hint_query = f"SELECT municipality FROM airport WHERE name = '{airport_name}'"
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(hint_query)
    hint = cursor.fetchone()
    return hint[0] if hint else None


def upsert_into_leaderboard(userid, score, total_guesses):
    """Inserts score from played game into leaderboard"""
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(f"select username from user where id = '{userid}'")
    name = cursor.fetchone()
    cursor.execute(
        "INSERT INTO leaderboard (user_id, name, score, total_guesses) VALUES (%s, %s, %s, %s) ON DUPLICATE KEY UPDATE score = %s, total_guesses = %s",
        (userid, name[0], score, total_guesses, score, total_guesses),
    )


def get_leaderboard():
    """Get leaderboard information"""
    cursor = db.get_conn().cursor(buffered=True)
    leaderboard_query = """
        SELECT user_id, name, score, (score / total_guesses) * 100 AS accuracy,
            RANK() OVER (ORDER BY score DESC, (score / total_guesses) DESC) AS ranking
        FROM leaderboard
        LIMIT 10
    """
    cursor.execute(leaderboard_query)
    leaderboard_data = cursor.fetchall()
    print("\nLeaderboard")
    print("---------------------------------------------------------------")
    print("User ID   |  Username   |  Score      |  Accuracy    |  Rank")
    print("---------------------------------------------------------------")
    for row in leaderboard_data:
        if row[3] is None:
            continue
        else:
            print(
                f"{row[0]:<9} |  {row[1]:<10} |  {row[2]:<11}|  {row[3]:<5.1f}%      |  {row[4]}",
            )


def play_game_in_terminal(userid, game_state_id):
    """Starts the game"""
    (
        score,
        total_incorrect,
        current_incorrect,
        airport_ident,
        total_guesses,
    ) = data.get_existing_gamestate(game_state_id)

    if airport_ident is not None:
        airport = airport_ident

    else:
        airport = get_random_airport(game_state_id)
        data.insert_into_selected_airports(airport, game_state_id)

    airport_name = get_airport_name(airport)

    continent_hint = get_continent_hint(airport_name)
    municipality_hint = get_municipality_hint(airport_name)

    if current_incorrect > 0:
        print("Hints: ")
        print("\n" + "=" * 50)
        print(f"Continent: {continent_hint}")
        if current_incorrect > 1:
            print(f"City: {municipality_hint}")
        print("=" * 50 + "\n")

    while score != 439:
        print(f"Airport: {score + 1} / 439\n")
        print(f"What country is this airport located in: {airport_name}")
        print("To save your game and exit to main menu, type 'quit'.\n")
        country_name = str.casefold(get_airport_country(airport_name))
        # prints country name in terminal for debugging purposes (USE IN DEBUGGING ONLY!)
        print(country_name)
        user_input = input("Input your guess: ").casefold()

        if user_input != "quit":
            total_guesses += 1

        if user_input == "quit":
            data.update_gamestate(
                score,
                total_incorrect,
                current_incorrect,
                airport,
                userid,
                total_guesses,
            )
            upsert_into_leaderboard(userid, score, total_guesses)
            print("\nThank you for playing!\n")
            break

        if user_input != country_name:
            print("\nYour guess was wrong! Try again. \n")
            current_incorrect += 1
            total_incorrect += 1
            continent_hint = get_continent_hint(airport_name)
            municipality_hint = get_municipality_hint(airport_name)

            if current_incorrect == 1:
                print("\n" + "=" * 50)
                print("Here is your first hint!")
                print(f"This country is located in {continent_hint}")
                print("=" * 50 + "\n")

            if current_incorrect == 2:
                print("\n" + "=" * 50)
                print("Here is your second hint!")
                print(f"This airport is located in {municipality_hint}")
                print("=" * 50 + "\n")

            if current_incorrect > 2:
                print("Hints: ")
                print("\n" + "=" * 50)
                print(f"Continent: {continent_hint}")
                print(f"City: {get_municipality_hint(airport_name)}")
                print("=" * 50)

        else:
            print("Correct!")
            score += 1
            current_incorrect = 0

            airport = get_random_airport(game_state_id)
            airport_name = get_airport_name(airport)
            data.insert_into_selected_airports(airport, game_state_id)

        if score == 439:
            data.update_gamestate(
                score,
                total_incorrect,
                current_incorrect,
                airport,
                userid,
                total_guesses,
            )
            upsert_into_leaderboard(userid, score, total_guesses)
            print("\nCongratulations! You won the game!\n")
            print(
                "If you want to play again using the same profile, you will have to delete your save data.",
            )
            print("Caution as this will also override your leaderboard data\n")
