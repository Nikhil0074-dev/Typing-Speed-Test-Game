# Typing Speed Test Game-with Leaderboard and Database

## Project Overview

The Typing Speed Test Game is a web-based application that measures a user's typing speed and accuracy while maintaining a global leaderboard stored in a database. Users can register, take typing tests, and compare their performance with other players.

The system calculates Words Per Minute (WPM), accuracy, and error count, then stores the results in a database. The leaderboard ranks players based on their best typing scores.

This project demonstrates full-stack web development, combining frontend technologies with backend logic and database management.

## Project Objectives

The main objectives of this project are:

- Measure typing speed and accuracy
- Store player scores in a database
- Display a real-time leaderboard
- Allow users to create accounts and track their progress
- Provide an interactive typing practice environment

## Key Features

### 1. User Registration and Login

Users must create an account before participating.

**Example:**
```
Username: Nikhil
Email: nikhil@example.com
Password: ********
```

This allows the system to track each player's performance.

### 2. Random Paragraph Generation

The game displays random text passages for typing practice.

**Example:**
```
Technology is evolving rapidly and software development plays an important role in modern society.
```

**Difficulty levels:**
- **Easy**: Short sentences
- **Medium**: Paragraphs
- **Hard**: Technical or long passages

### 3. Real-Time Typing Feedback

As the user types:
- **Correct characters** → highlighted **green**
- **Incorrect characters** → highlighted **red**

This helps users correct mistakes quickly.

### 4. Typing Speed Calculation

Typing speed is measured in **Words Per Minute (WPM)**.

**Formula:**
```
WPM = (Total Characters Typed / 5) / Time in Minutes
```

**Example result:**
```
Typing Speed: 65 WPM
```

### 5. Accuracy Calculation

**Formula:**
```
Accuracy = (Correct Characters / Total Characters) × 100
```

**Example:**
```
Accuracy: 94%
```

### 6. Countdown Timer

The test runs for a limited time:
- 30 seconds
- 60 seconds
- 120 seconds

**Example display:**
```
Time Left: 25 seconds
```

### 7. Leaderboard System

The leaderboard shows the **top players** based on their typing speed.

**Example leaderboard:**
```
Rank | Username | WPM | Accuracy
1    | Nikhil   | 82  | 96%
2    | Rahul    | 75  | 93%
3    | Priya    | 72  | 95%
```

Leaderboard updates automatically when a new score is recorded.

### 8. Personal Performance History

Users can view their **previous results**.

**Example:**
```
Date    | WPM | Accuracy
15 Mar  | 60  | 91%
16 Mar  | 65  | 94%
17 Mar  | 70  | 96%
```

### 9. Difficulty Levels

Users can select typing difficulty:
- **Easy**: Short sentences
- **Medium**: Paragraphs
- **Hard**: Technical or long passages

### 10. Dark Mode Interface

Users can switch between:
- **Light Mode**
- **Dark Mode**

Improves readability.

##  System Workflow

```
User registers or logs in
         ↓
User starts typing test
         ↓
Random text is displayed
         ↓
User types text within time limit
         ↓
System calculates WPM and accuracy
         ↓
Score stored in database
         ↓
Leaderboard updated
```

##  Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Python (Flask)

### Database
- SQLite

### Development Tools
- VS Code
- Web Browser
- GitHub

##  Database Design

**scores table:**
| Field    | Type   | Description          |
|----------|--------|----------------------|
| id       | INT    | Primary key          |
| username | VARCHAR| Player name          |
| wpm      | INT    | Typing speed         |
| accuracy | FLOAT  | Accuracy percentage  |
| date     | DATE   | Test date            |

**Example Leaderboard Query (Python + SQLite):**
```sql
SELECT u.username, MAX(s.wpm) AS best_wpm, AVG(s.accuracy) as avg_accuracy
FROM scores s 
JOIN users u ON s.user_id = u.id
GROUP BY u.username
ORDER BY best_wpm DESC
LIMIT 10;
```

##  Project File Structure

```
Typing Speed Test Game/
│
├── frontend/
│   ├── index.html         # Main game UI
│   ├── style.css          # Styling, dark mode
│   ├── script.js          # Game logic, AJAX
│
├── backend/
│   ├── app.py            # Flask server, API routes
│   ├── database.py       # DB operations, bcrypt
│
├── database/
│   └── typing_scores.db  # SQLite DB
│
├── data/
│   └── sentences.json    # Typing passages by difficulty
│
├── templates/
│   ├── leaderboard.html  # Standalone LB page
│   └── profile.html      # History page
│
└── README.md
```

##  Quick Start

### 1. Setup Environment
```bash
cd typing-speed-game
python -m venv venv
venv\Scripts\activate  # Windows
pip install flask flask-cors bcrypt
```

### 2. Initialize Database
```bash
python backend/database.py init
# Output: "DB initialized."
```

### 3. Run Server
```bash
python backend/app.py
```
Open `http://localhost:5000`

### 4. Standalone Frontend Test
Open `frontend/index.html` (no save/LB)

##  How to Use

1. **Login/Register** (modal)
2. **Select difficulty/timer**
3. **Click "Start Test"**
4. **Type the target text** (green/red highlights)
5. **View results** (WPM, accuracy, errors)
6. **Save score** → updates leaderboard/history

##  Formulas Explained

**WPM:** `(correct_chars / 5) / (elapsed_minutes)`
**Accuracy:** `(correct_chars / typed_chars) * 100`

##  Troubleshooting

- **DB error**: Rerun `python backend/database.py init`
- **CORS error**: flask-cors installed
- **No bcrypt**: `pip install bcrypt`

##  Learning Outcomes

- Full-stack development (frontend/backend/DB)
- JavaScript DOM manipulation & AJAX
- Flask REST API
- SQLite CRUD with joins
- Password hashing (bcrypt)
- Responsive CSS (dark mode)
