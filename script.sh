#!/bin/bash
set -e

echo "Starting app..."

OS="$(uname -s)"
echo "Detected OS: $OS"

echo "Frontend setup..."
cd frontend
npm install
npm run dev &

cd ..
cd backend

echo "Backend setup..."
if [ ! -d "venv" ]; then
    echo "Virtual environment setup..."
    python -m venv venv
fi

# Activate venv (cross-platform)
if [ -f "venv/Scripts/activate" ]; then
    source venv/Scripts/activate
elif [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
fi

pip install -r requirements.txt

echo "Database setup..."
python - <<'EOF'
from config.database import Base, engine
Base.metadata.create_all(bind=engine)
print("Database created")
EOF

uvicorn main:app --reload &

echo "Opening app..."
if [[ "$OS" == "Linux" ]]; then
    xdg-open "http://localhost:5173" || echo "Open manually: http://localhost:5173"
elif [[ "$OS" == "Darwin" ]]; then
    open "http://localhost:5173"
elif [[ "$OS" == MINGW* || "$OS" == CYGWIN* ]]; then
    start "http://localhost:5173"
else
    echo "Unknown OS. Open manually: http://localhost:5173"
fi

echo "App running. Press Ctrl+C to stop."
wait
