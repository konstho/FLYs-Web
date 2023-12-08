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
	save_state = game_state.get_existing_gamestate(userid)
	if save_state is None:
		return jsonify({"error_message": "Save data not found"}), HTTPStatus.NOT_FOUND
	return jsonify({"score": save_state[0],
	                "total_incorrect": save_state[1],
	                "current_incorrect": save_state[2],
	                "airport_ident": save_state[3],
	                "total_guesses": save_state[4]})


@app.route('/save_state_id/by_userid/<userid>', methods=['GET'])
def get_game_state_id(userid):
	save_state_id = game_state.get_existing_game_state_id(userid)
	if save_state_id is None:
		return jsonify({"error_message": "Save state id not found"}), HTTPStatus.NOT_FOUND
	return jsonify({"game_state_id": save_state_id})


@app.route('/get_random_airport/<game_state_id>', methods=['GET'])
def random_airport(game_state_id):
	airport = game_logic.get_random_airport(game_state_id)
	if airport is None:
		return jsonify({'message': 'No airport found'}), HTTPStatus.NOT_FOUND
	else:
		return jsonify({'airport': airport})


if __name__ == '__main__':
	app.run(debug=True)
