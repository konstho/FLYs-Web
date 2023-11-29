from sql_connection import connection


def register(new_username, new_password):
    cursor = connection.cursor(buffered=True)
    cursor.execute(
        "INSERT INTO user (username, password) VALUES (%s, %s) RETURNING id",
        (new_username, new_password),
    )
    user_id = cursor.fetchone()
    print("Registering successful. You may now log in!")
    return user_id[0] if user_id else None


def log_in(username, password):
    cursor = connection.cursor(buffered=True)
    cursor.execute(
        "SELECT id FROM user WHERE username = %s AND password = %s",
        (username, password),
    )
    user_id = cursor.fetchone()
    return user_id[0] if user_id else None


def authenticate(username, password):
    cursor = connection.cursor(buffered=True)
    cursor.execute(
        "SELECT username, password FROM user WHERE username = %s AND password = %s",
        (username, password),
    )
    auth = cursor.fetchone()
    cursor.close()
    return auth is not None
