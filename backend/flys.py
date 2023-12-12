import game_logic as game
import game_state as data
import user_management as user

print("Welcome!")

while True:
    print("Choose an action.\n")
    print("1. Log in to your account")
    print("2. Register a new account\n")

    choice = input("Choose (1/2): ")
    print("")

    if choice == "1":
        username = input("Input your username: ")
        password = input("Input your password: ")
        print("")

        userid = user.log_in(username, password)
        auth = user.authenticate(username, password)
        game_state_id = data.get_existing_game_state_id(userid)

        if auth is not True:
            print("Wrong username or password.\n")

        else:
            break

    elif choice == "2":
        new_username = input("Input new username: ")
        new_password = input("input password: ")
        print("")

        new_userid = user.register(new_username, new_password)
        game_state_id = data.create_initial_gamestate(new_userid)

print("Welcome to FLYs!\n")

while choice != 1 or choice != 6:
    print("Options:\n")
    print("1. Start game")
    print("2. View leaderboard")
    print("3. Update leaderboard")
    print("4. Instructions")
    print("5. Erase save file")
    print("6. Quit\n")
    choice = input("Enter your choice (1/2/3/4/5/6): ")
    print("")

    # If statement to play the game if 1 is inputted at the starting prompt
    if choice == "1":
        (
            score,
            total_incorrect,
            current_incorrect,
            airport_ident,
            total_guesses,
        ) = data.get_existing_gamestate(userid)
        if score == 439:
            print(
                "You have already achieve maximum amount of points using this save file!\n"
                "Erase the save data to play again with this user or register a new one.\n",
            )

        else:
            game.play_game_in_terminal(userid, game_state_id)

    # If statement to print leaderboard to terminal if 2 is inputted at the starting prompt
    if choice == "2":
        game.get_leaderboard()
        print("")

    elif choice == "3":
        (
            score,
            total_incorrect,
            current_incorrect,
            airport_ident,
            total_guesses,
        ) = data.get_existing_gamestate(userid)
        game.upsert_into_leaderboard(userid, score, total_guesses)
        print("Leaderboard data updated successfully!")

    # If statement to print instructions of the game to terminal if 4 is inputted at the starting prompt.
    elif choice == "4":
        print(
            "\nInstructions:\n"
            "1. Start the game and guess the country of the given airport.\n"
            "2. Beat the game by guessing 439 countries correctly.\n"
            "3. Upon inputting a wrong guess, you will receive a hint. This caps at 2 hints.\n"
            "   - The first hint is the continent where the airport is located.\n"
            "   - The second hint is the municipality of the airport.\n"
            "4. View the leaderboard to see how you compare to other players.\n"
            "5. If the player completes the game and wants to play again with\n"
            "   the same user, they can choose the 4th option in the main menu to\n"
            "   erase their save file.\n",
        )

    # If statement for erasing userdata if the player wants to
    elif choice == "5":
        decision = input(
            "Are you sure you want to erase your save file? (y/n)\n",
        ).lower()
        if decision == "y":
            data.reset_userdata(userid, game_state_id)
            print("Save data erased successfully!")
        else:
            continue

    # If statement to exit the game if 6 is inputted at the starting prompt
    elif choice == "6":
        print("\nGoodbye!")
        exit()
