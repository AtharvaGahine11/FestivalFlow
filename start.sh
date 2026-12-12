#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ -d "/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home" ]; then
  export JAVA_HOME="/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
fi

echo "Starting FestivalFlow Backend (Java 21 + Spring Boot on http://localhost:8080)..."
(cd "$ROOT_DIR/backend" && mvn spring-boot:run) &
BACKEND_PID=$!

echo "Starting FestivalFlow Frontend (React + Vite on http://localhost:5173)..."
(cd "$ROOT_DIR/frontend" && npm run dev) &
FRONTEND_PID=$!

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true" EXIT
wait
