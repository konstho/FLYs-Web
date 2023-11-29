import mysql.connector

# Create a MySQL connection.
# Make sure to use your own password.
connection = mysql.connector.connect(
    host="localhost",
    port=3306,
    database="flight_game",
    user="root",
    password="2311",
    autocommit=True,
)
