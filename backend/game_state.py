from backend.database import Database

db = Database()


def create_initial_gamestate(userid):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(
        "INSERT INTO game_state (user_id, score, total_incorrect, current_incorrect, airport_ident, total_guesses) "
        "VALUES (%s, 0, 0, 0, NULL, 0) RETURNING id",
        (userid,),
    )
    game_state_id = cursor.fetchone()
    return game_state_id[0] if game_state_id else None


def get_existing_gamestate(game_state_id):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(
        "SELECT score, total_incorrect, current_incorrect, airport_ident, total_guesses FROM game_state where id = %s",
        (game_state_id,),
    )
    game_state = cursor.fetchone()
    return game_state if game_state else None


def get_existing_game_state_id(userid):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute("select id from game_state where user_id = %s", (userid,))
    game_state_id = cursor.fetchone()
    return game_state_id[0] if game_state_id else None


def update_gamestate(
        score, total_incorrect, current_incorrect, airport_ident, userid, total_guesses,
):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(
        f"UPDATE game_state SET score = '{score}', total_incorrect = '{total_incorrect}', current_incorrect = '{current_incorrect}', airport_ident = '{airport_ident}', total_guesses = '{total_guesses}' where user_id = '{userid}'",
    )


def reset_userdata(userid, game_state_id):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(
        f"UPDATE game_state SET score = '0', total_incorrect = '0', current_incorrect = '0', airport_ident = NULL, total_guesses = '0' where user_id = '{userid}'",
    )
    cursor.execute(
        f"DELETE FROM selected_airports WHERE game_state_id = '{game_state_id}'",
    )


def insert_into_selected_airports(airport_ident, game_state_id):
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(
        f"INSERT INTO selected_airports (airport_ident, game_state_id) VALUES ('{airport_ident}', {game_state_id})",
    )
