import random
from http import HTTPStatus

from flask import Flask, request, jsonify
from flask_cors import CORS

from backend import user_management, game_state, game_logic

app = Flask(__name__)
cors = CORS(app)


@app.route('/register', methods=['POST'])
def register_user():
    username = request.form.get('newUsername')
    password = request.form.get('newPassword')
    if username is None or password is None:
        return (jsonify({"error_message": "Register should contain both username and password"}),
                HTTPStatus.BAD_REQUEST)
    user_exists = user_management.user_exists(username)
    if user_exists is True:
        return jsonify({"error_message": "Username already exists"}), HTTPStatus.BAD_REQUEST
    userid = user_management.register(username, password)
    game_state.create_initial_gamestate(userid)
    return jsonify({"userid": userid}), HTTPStatus.CREATED


@app.route('/login', methods=['POST'])
def login_user():
    username = request.form.get('username')
    password = request.form.get('password')

    if username is None or password is None:
        return (jsonify({"error_message": "Login should contain both username and password"}),
                HTTPStatus.BAD_REQUEST)

    userid = user_management.log_in(username, password)

    if userid is None:
        return jsonify({"error_message": "Username or password incorrect"}), HTTPStatus.UNAUTHORIZED

    return jsonify({"userid": userid}), HTTPStatus.OK


@app.route('/save_state/by_userid/<userid>', methods=['GET'])
def get_save_data(userid):
    save_state_id = game_state.get_existing_game_state_id(userid)
    save_state = game_state.get_existing_gamestate(save_state_id)

    if save_state is None:
        return jsonify({"error_message": "Save data not found"}), HTTPStatus.NOT_FOUND

    return jsonify({"score": save_state[0],
                    "total_incorrect": save_state[1],
                    "current_incorrect": save_state[2],
                    "airport_ident": save_state[3],
                    "total_guesses": save_state[4],
                    "save_state_id": save_state_id,
                    "userid": userid})


@app.route("/reset_user_data/by_userid/<userid>", methods=["PATCH"])
def reset_user_data(userid):
    try:
        save_state_id = game_state.get_existing_game_state_id(userid)
        game_state.reset_userdata(userid, save_state_id)
        return jsonify({})
    except Exception as e:
        return jsonify({"error_message": str(e)}), HTTPStatus.BAD_REQUEST


@app.route('/get_airport_info/<userid>', methods=['GET'])
def get_airport_info(userid):
    save_state_id = game_state.get_existing_game_state_id(userid)
    save_state = game_state.get_existing_gamestate(save_state_id)
    icao = save_state[3]

    if icao is None:
        icao = game_logic.get_random_airport(save_state_id)
        game_state.update_gamestate(
            userid=userid,
            score=save_state[0],
            total_incorrect=save_state[1],
            current_incorrect=save_state[2],
            airport_ident=save_state[3],
            total_guesses=save_state[4]
        )
        if icao is None:
            return jsonify({'error_message': 'No icao found'}), HTTPStatus.NOT_FOUND

        game_state.insert_into_selected_airports(icao, save_state_id)
    airport = game_logic.get_airport_name(icao)

    if airport is None:
        return jsonify({'error_message': 'No airport found'}), HTTPStatus.NOT_FOUND

    country = game_logic.get_airport_country(icao)
    return jsonify({'airport': airport, "country": country, "icao": icao}), HTTPStatus.OK


@app.route('/get_next_airport/<userid>', methods=['GET'])
def get_next_airport(userid):
    save_state_id = game_state.get_existing_game_state_id(userid)
    save_state = game_state.get_existing_gamestate(save_state_id)
    icao = game_logic.get_random_airport(save_state_id)

    game_state.update_gamestate(
        userid=userid,
        score=save_state[0],
        total_incorrect=save_state[1],
        current_incorrect=save_state[2],
        airport_ident=save_state[3],
        total_guesses=save_state[4]
    )
    if icao is None:
        return jsonify({'error_message': 'No icao found'}), HTTPStatus.NOT_FOUND
    game_state.insert_into_selected_airports(icao, save_state_id)
    airport = game_logic.get_airport_name(icao)
    if airport is None:
        return jsonify({'error_message': 'No airport found'}), HTTPStatus.NOT_FOUND
    country = game_logic.get_airport_country(icao)
    return jsonify({'airport': airport, "country": country, "icao": icao}), HTTPStatus.OK


@app.route('/get_random_countries/<icao>', methods=['GET'])
def get_random_countries(icao):
    right_country = game_logic.get_airport_country(icao)
    if right_country is None:
        return jsonify({'error_message': 'No country found'}), HTTPStatus.NOT_FOUND
    countries = game_logic.get_random_countries(right_country)
    if countries is None:
        return jsonify({'error_message': 'No countries found'}), HTTPStatus.NOT_FOUND
    country_names = [country[0] for country in countries]
    country_names += [right_country]
    random.shuffle(country_names)
    randomized_json = {str(i): country_names[i] for i in range(len(country_names))}
    randomized_json["correct_country"] = right_country
    return randomized_json, HTTPStatus.OK


@app.route('/get_next_random_countries/<icao>', methods=['GET'])
def get_next_random_countries(icao):
    right_country = game_logic.get_airport_country(icao)
    if right_country is None:
        return jsonify({'error_message': 'No country found'}), HTTPStatus.NOT_FOUND
    countries = game_logic.get_random_countries(right_country)
    if countries is None:
        return jsonify({'error_message': 'No countries found'}), HTTPStatus.NOT_FOUND
    country_names = [country[0] for country in countries]
    country_names += [right_country]
    random.shuffle(country_names)
    randomized_json = {str(i): country_names[i] for i in range(len(country_names))}
    randomized_json["correct_country"] = right_country
    return randomized_json, HTTPStatus.OK


@app.route("/update_save_state/<userid>", methods=['PATCH'])
def update_save_state(userid):
    try:
        save_state_update = request.get_json()
        game_state.update_gamestate(
            userid=userid,
            score=save_state_update["score"],
            total_incorrect=save_state_update["total_incorrect"],
            current_incorrect=save_state_update["current_incorrect"],
            airport_ident=save_state_update["airport_ident"],
            total_guesses=save_state_update["total_guesses"]
        )
        return jsonify({})

    except Exception as e:
        return jsonify({"error_message": str(e)}), HTTPStatus.BAD_REQUEST


if __name__ == '__main__':
    app.run(debug=True)
