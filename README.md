# Atlas Mentor (Flask)

Atlas Mentor is a production-ready, adaptive ML learning assistant. It adjusts explanations by level, detects confusion, and includes interview-mode practice backed by PostgreSQL.

## Features
- Adaptive Learning Engine (beginner / intermediate / advanced)
- Confusion Detection loop with simplified fallback
- Interview Mode with scoring and feedback
- Code generation scaffolding
- User accounts, learning history, bookmarks, interview scores
- Voice input and speech output (browser Web Speech API)

## Local Run

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
export SECRET_KEY="dev-secret"
export DATABASE_URL="sqlite:///local.db"
python3 app.py
```

Open `http://127.0.0.1:5000`.

## Production Deployment (Render/Railway)

Environment variables:
- `SECRET_KEY` (required)
- `DATABASE_URL` (PostgreSQL connection string)
- `PORT` (provided by platform)
- `HOST` (optional, defaults to 0.0.0.0)
- `FLASK_ENV=production`
- `FLASK_DEBUG=0`

Procfile:
```
web: gunicorn app:app
```

## Database

Models:
- Users
- Learning History
- Saved Lessons
- Interview Scores

Notes:
- For production, run migrations or manage schema externally. Local runs auto-create tables when `AUTO_CREATE_DB=1` (default in dev config).
