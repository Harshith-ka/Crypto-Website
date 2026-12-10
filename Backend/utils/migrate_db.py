
import sqlite3

def migrate_db():
    print("Migrating database...")
    try:
        conn = sqlite3.connect('backend/stocklab.db')
        cursor = conn.cursor()
        
        # Check if competition_id exists in trades
        try:
            cursor.execute("SELECT competition_id FROM trades LIMIT 1")
            print("competition_id already exists in trades")
        except sqlite3.OperationalError:
            print("Adding competition_id to trades...")
            cursor.execute("ALTER TABLE trades ADD COLUMN competition_id INTEGER REFERENCES competitions(id)")
            
        # Check if competition_id exists in positions
        try:
            cursor.execute("SELECT competition_id FROM positions LIMIT 1")
            print("competition_id already exists in positions")
        except sqlite3.OperationalError:
            print("Adding competition_id to positions...")
            cursor.execute("ALTER TABLE positions ADD COLUMN competition_id INTEGER REFERENCES competitions(id)")
            
        conn.commit()
        conn.close()
        print("Migration successful!")
        
    except Exception as e:
        print(f"Migration failed: {e}")

if __name__ == "__main__":
    migrate_db()
