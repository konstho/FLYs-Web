import mysql.connector


# Remember to use your own credentials in the database variables
class Database:
    def __init__(self):
        self.conn = mysql.connector.connect(
            host="localhost",
            port=3306,
            database="flight_game",
            user="root",
            password="2311",
            autocommit=True,
        )

    def get_conn(self):
        return self.conn
