
import sqlite3
import os

db_path = "stocklab.db"

def check_db():
    if not os.path.exists(db_path):
        print(f"Database {db_path} not found")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    print("--- Users Table Schema ---")
    cursor.execute("PRAGMA table_info(users)")
    columns = cursor.fetchall()
    for col in columns:
        print(col)

    print("\n--- Users Table Data (first row) ---")
    cursor.execute("SELECT * FROM users LIMIT 1")
    row = cursor.fetchone()
    if row:
        colnames = [description[0] for description in cursor.description]
        print(dict(zip(colnames, row)))
    else:
        print("No users found")

    conn.close()

if __name__ == "__main__":
    check_db()
