#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

IMAGE="ghcr.io/vivekadabala-21/hospital-management-system"
GIT_SHA="$(git rev-parse --short HEAD)"

echo "======================================"
echo " HMS LOCAL CI PIPELINE"
echo " Commit: $GIT_SHA"
echo "======================================"

echo "[1/5] Checking Docker..."
docker info >/dev/null

echo "[2/5] Installing frontend dependencies..."
cd frontend
npm ci

echo "[3/5] Building React frontend..."
npm run build
cd "$ROOT_DIR"

echo "[4/5] Running Maven verification..."
mvn clean verify

echo "[5/5] Building Docker image..."
docker build -t "$IMAGE:$GIT_SHA" -t "$IMAGE:latest" .

echo "======================================"
echo " CI BUILD SUCCESSFUL"
echo " Image: $IMAGE:$GIT_SHA"
echo "======================================"

if [[ "${1:-}" == "--push" ]]; then
  : "${GHCR_USERNAME:?Set GHCR_USERNAME before using --push}"
  : "${GHCR_TOKEN:?Set GHCR_TOKEN before using --push}"

  printf '%s' "$GHCR_TOKEN" |
    docker login ghcr.io -u "$GHCR_USERNAME" --password-stdin

  docker push "$IMAGE:$GIT_SHA"
  docker push "$IMAGE:latest"

  docker logout ghcr.io
fi
