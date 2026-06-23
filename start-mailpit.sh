#!/usr/bin/env bash
# Use this script to start a docker container for a local development Mailpit instance
# Mailpit is a mail testing tool that provides an SMTP server and a web UI to view captured emails.

# TO RUN ON WINDOWS:
# 1. Install WSL (Windows Subsystem for Linux) - https://learn.microsoft.com/en-us/windows/wsl/install
# 2. Install Docker Desktop or Podman Deskop
#    - Docker Desktop for Windows - https://docs.docker.com/docker-for-windows/install/
#    - Podman Desktop - https://podman.io/getting-started/installation
# 3. Open WSL - `wsl`
# 4. Run this script - `./start-mailpit.sh`

# On Linux and macOS you can run this script directly - `./start-mailpit.sh`

# import env variables from .env
set -a
source .env

# Default environment variables if not defined in .env
MAILPIT_SMTP_PORT="${MAILPIT_SMTP_PORT:-1025}"
MAILPIT_WEB_PORT="${MAILPIT_WEB_PORT:-8025}"
MAILPIT_CONTAINER_NAME="${MAILPIT_CONTAINER_NAME:-mailpit}"
MAILPIT_IMAGE="${MAILPIT_IMAGE:-axllent/mailpit:latest}"

# Use the web port as the main API endpoint port (Mailpit listens on the same port for web and API)
MAILPIT_API_URL="http://localhost:${MAILPIT_WEB_PORT}"

if ! [ -x "$(command -v docker)" ] && ! [ -x "$(command -v podman)" ]; then
  echo -e "Docker or Podman is not installed. Please install docker or podman and try again.\nDocker install guide: https://docs.docker.com/engine/install/\nPodman install guide: https://podman.io/getting-started/installation"
  exit 1
fi

# determine which docker command to use
if [ -x "$(command -v docker)" ]; then
  DOCKER_CMD="docker"
elif [ -x "$(command -v podman)" ]; then
  DOCKER_CMD="podman"
fi

if ! $DOCKER_CMD info > /dev/null 2>&1; then
  echo "$DOCKER_CMD daemon is not running. Please start $DOCKER_CMD and try again."
  exit 1
fi

# Function to check if a port is in use
check_port() {
  local port=$1
  if command -v nc >/dev/null 2>&1; then
    if nc -z localhost "$port" 2>/dev/null; then
      echo "Port $port is already in use."
      return 0
    fi
  else
    echo "Warning: Unable to check if port $port is already in use (netcat not installed)"
    read -p "Do you want to continue anyway? [y/N]: " -r REPLY
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      return 1  # continue
    else
      echo "Aborting."
      exit 1
    fi
  fi
  return 1  # port is free
}

# Check both SMTP and web ports
for PORT in "$MAILPIT_SMTP_PORT" "$MAILPIT_WEB_PORT"; do
  if check_port "$PORT"; then
    echo "Port $PORT is already in use. Please choose different ports or stop the conflicting service."
    exit 1
  fi
done

if [ "$($DOCKER_CMD ps -q -f name=$MAILPIT_CONTAINER_NAME)" ]; then
  echo "Mailpit container '$MAILPIT_CONTAINER_NAME' already running"
  # Optionally verify API health
  if command -v curl >/dev/null 2>&1; then
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$MAILPIT_API_URL/api/v1/health" 2>/dev/null)
    if [ "$HTTP_STATUS" = "200" ]; then
      echo "Mailpit API is healthy (HTTP $HTTP_STATUS)"
    else
      echo "Warning: Mailpit API returned HTTP $HTTP_STATUS"
    fi
  fi
  exit 0
fi

if [ "$($DOCKER_CMD ps -q -a -f name=$MAILPIT_CONTAINER_NAME)" ]; then
  $DOCKER_CMD start "$MAILPIT_CONTAINER_NAME"
  echo "Existing Mailpit container '$MAILPIT_CONTAINER_NAME' started"
  exit 0
fi

# Start a new Mailpit container
$DOCKER_CMD run -d \
  --name "$MAILPIT_CONTAINER_NAME" \
  -p "$MAILPIT_SMTP_PORT":1025 \
  -p "$MAILPIT_WEB_PORT":8025 \
  "$MAILPIT_IMAGE" && echo "Mailpit container '$MAILPIT_CONTAINER_NAME' was successfully created"

# Give the container a moment to start
sleep 2

# Check API health to confirm the service is responsive
if command -v curl >/dev/null 2>&1; then
  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$MAILPIT_API_URL/api/v1/health" 2>/dev/null)
  if [ "$HTTP_STATUS" = "200" ]; then
    echo "Mailpit API is reachable (HTTP $HTTP_STATUS)"
  else
    echo "Warning: Mailpit API returned HTTP $HTTP_STATUS. The container may still be starting or misconfigured."
  fi
else
  echo "curl not installed; skipping API health check."
fi

echo "Mailpit is now available:"
echo "  - SMTP server: localhost:$MAILPIT_SMTP_PORT (no authentication required)"
echo "  - Web UI: $MAILPIT_API_URL"
