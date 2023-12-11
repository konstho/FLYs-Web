from backend.database import Database

db = Database()


def get_continent_hint(airport_name):
    """Provides continent hint"""
    hint_query = f"SELECT continent FROM airport WHERE name = '{airport_name}'"
    cursor = db.get_conn().cursor(buffered=True)
    cursor.execute(hint_query)
    continent_hint = cursor.fetchone()
    if continent_hint[0] == "OC":
        continent_hint = "Oceania"

    elif continent_hint[0] == "EU":
        continent_hint = "Europe"

    elif continent_hint[0] == "NA":
        continent_hint = "North America"

    elif continent_hint[0] == "SA":
        continent_hint = "South America"

    elif continent_hint[0] == "AF":
        continent_hint = "Africa"

    elif continent_hint[0] == "AN":
        continent_hint = "Antarctica"

    elif continent_hint[0] == "AS":
        continent_hint = "Asia"

    return continent_hint
