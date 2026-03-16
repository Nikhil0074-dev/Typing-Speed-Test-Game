import sqlite3
import bcrypt
from datetime import datetime

DB_PATH = 'C:/Users/dell/Desktop/typing-speed-game/database/typing_scores.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  username TEXT UNIQUE NOT NULL,
                  email TEXT UNIQUE,
                  password_hash TEXT NOT NULL)''')
    c.execute('''CREATE TABLE IF NOT EXISTS scores
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  user_id INTEGER,
                  wpm INTEGER,
                  accuracy REAL,
                  date TEXT,
                  difficulty TEXT,
                  FOREIGN KEY (user_id) REFERENCES users (id))''')
    conn.commit()
    conn.close()
    print("DB initialized.")

def get_conn():
    return sqlite3.connect(DB_PATH)

def hash_password(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password, hash_):
    return bcrypt.checkpw(password.encode('utf-8'), hash_.encode('utf-8'))

def register_user(username, email, password):
    conn = get_conn()
    c = conn.cursor()
    try:
        pwd_hash = hash_password(password)
        c.execute("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
                  (username, email, pwd_hash))
        user_id = c.lastrowid
        conn.commit()
        return {'id': user_id, 'username': username}
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()

def login_user(username, password):
    conn = get_conn()
    c = conn.cursor()
    c.execute("SELECT id, password_hash FROM users WHERE username = ?", (username,))
    row = c.fetchone()
    conn.close()
    if row and verify_password(password, row[1]):
        return {'id': row[0], 'username': username}
    return None

def get_user_id(username):
    conn = get_conn()
    c = conn.cursor()
    c.execute("SELECT id FROM users WHERE username = ?", (username,))
    row = c.fetchone()
    conn.close()
    return row[0] if row else None

def submit_score(user_id, wpm, accuracy, difficulty):
    conn = get_conn()
    c = conn.cursor()
    date = datetime.now().strftime('%Y-%m-%d')
    c.execute("INSERT INTO scores (user_id, wpm, accuracy, date, difficulty) VALUES (?, ?, ?, ?, ?)",
              (user_id, wpm, accuracy, date, difficulty))
    conn.commit()
    conn.close()
    return True

def get_leaderboard():
    conn = get_conn()
    c = conn.cursor()
    c.execute("""
        SELECT u.username, MAX(s.wpm) as wpm, MAX(CASE WHEN s.wpm = MAX(s.wpm) THEN s.accuracy END) as accuracy
        FROM scores s JOIN users u ON s.user_id = u.id
        GROUP BY u.username
        ORDER BY wpm DESC LIMIT 10
    """)
    rows = [{'username': r[0], 'wpm': r[1], 'accuracy': r[2]} for r in c.fetchall()]
    conn.close()
    return rows

def get_user_history(username):
    user_id = get_user_id(username)
    if not user_id:
        return []
    conn = get_conn()
    c = conn.cursor()
    c.execute("""
        SELECT wpm, accuracy, date, difficulty FROM scores
        WHERE user_id = ? ORDER BY date DESC LIMIT 20
    """, (user_id,))
    rows = [{'wpm': r[0], 'accuracy': r[1], 'date': r[2], 'difficulty': r[3]} for r in c.fetchall()]
    conn.close()
    return rows

if __name__ == '__main__':
    init_db()
