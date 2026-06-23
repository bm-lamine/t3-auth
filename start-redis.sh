#!/usr/bin/env bash
# Use this script to start a docker container for a local development Redis instance

# TO RUN ON WINDOWS:
# 1. Install WSL (Windows Subsystem for Linux) - https://learn.microsoft.com/en-us/windows/wsl/install
# 2. Install Docker Desktop or Podman Deskop
# - Docker Desktop for Windows - https://docs.docker.com/docker-for-windows/install/
# - Podman Desktop - https://podman.io/getting-started/installation
# 3. Open WSL - `wsl`
# 4. Run this script - `./start-redis.sh`

# On Linux and macOS you can run this script directly - `./start-redis.sh`

# import env variables from .env if it exists
if [ -f .env ]; then
    set -a
    source .env
    set +a
else
    echo "Warning: .env file not found. Using default environment variables."
fi

# Default values (can be overridden in .env)
REDIS_PORT="${REDIS_PORT:-6379}"
REDIS_PASSWORD="${REDIS_PASSWORD:-}"  # empty means no password
REDIS_CONTAINER_NAME="${REDIS_CONTAINER_NAME:-redis}"
REDIS_IMAGE="${REDIS_IMAGE:-docker.io/redis:latest}"

# If REDIS_URL is provided, parse it (format: redis://[:password@]host:port/db)
if [ -n "$REDIS_URL" ]; then
    # Extract password and port from URL
    # e.g., redis://:secret@localhost:6379/0
    if [[ "$REDIS_URL" =~ ://:([^@]+)@ ]]; then
        REDIS_PASSWORD="${BASH_REMATCH[1]}"
    fi
    if [[ "$REDIS_URL" =~ :([0-9]+) ]]; then
        REDIS_PORT="${BASH_REMATCH[1]}"
    fi
fi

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

# Check if the Redis port is already in use
if command -v nc >/dev/null 2>&1; then
  if nc -z localhost "$REDIS_PORT" 2>/dev/null; then
    echo "Port $REDIS_PORT is already in use."
    exit 1
  fi
else
  echo "Warning: Unable to check if port $REDIS_PORT is already in use (netcat not installed)"
  read -p "Do you want to continue anyway? [y/N]: " -r REPLY
  if ! [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Aborting."
    exit 1
  fi
fi

if [ "$($DOCKER_CMD ps -q -f name=$REDIS_CONTAINER_NAME)" ]; then
  echo "Redis container '$REDIS_CONTAINER_NAME' already running"
  # Verify with redis-cli if available
  if command -v redis-cli >/dev/null 2>&1; then
    if redis-cli -p "$REDIS_PORT" -a "$REDIS_PASSWORD" ping 2>/dev/null | grep -q PONG; then
      echo "Redis is healthy (PONG)"
    else
      echo "Warning: Redis not responding to PING"
    fi
  else
    echo "redis-cli not installed; skipping health check."
  fi
  exit 0
fi

if [ "$($DOCKER_CMD ps -q -a -f name=$REDIS_CONTAINER_NAME)" ]; then
  $DOCKER_CMD start "$REDIS_CONTAINER_NAME"
  echo "Existing Redis container '$REDIS_CONTAINER_NAME' started"
  exit 0
fi

# If password is the default empty, warn and maybe generate one (like original)
if [ -z "$REDIS_PASSWORD" ]; then
  echo "You are using no password for Redis (default)."
  read -p "Should we generate a random password for you? [y/N]: " -r REPLY
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    # Generate a random password (alphanumeric)
    REDIS_PASSWORD=$(openssl rand -base64 12 | tr -d '+/=' | head -c 16)
    echo "Generated password: $REDIS_PASSWORD"
    # Update .env file if it exists
    if [ -f .env ]; then
      # Check if REDIS_PASSWORD is already in .env, replace or append
      if grep -q "^REDIS_PASSWORD=" .env; then
        if [[ "$(uname)" == "Darwin" ]]; then
          sed -i '' "s/^REDIS_PASSWORD=.*/REDIS_PASSWORD=$REDIS_PASSWORD/" .env
        else
          sed -i "s/^REDIS_PASSWORD=.*/REDIS_PASSWORD=$REDIS_PASSWORD/" .env
        fi
      else
        echo "REDIS_PASSWORD=$REDIS_PASSWORD" >> .env
      fi
      echo "Updated .env with generated password."
    else
      echo "No .env file found; please add REDIS_PASSWORD=$REDIS_PASSWORD to your environment."
    fi
  else
    echo "Proceeding with no password."
  fi
fi

# Build docker run command
DOCKER_RUN_ARGS=(
  -d
  --name "$REDIS_CONTAINER_NAME"
  -p "$REDIS_PORT":6379
)

# Add password if provided
if [ -n "$REDIS_PASSWORD" ]; then
  DOCKER_RUN_ARGS+=( -e "REDIS_PASSWORD=$REDIS_PASSWORD" )
  # For Redis official image, password can be set via --requirepass in command
  # We'll use the command to set requirepass
  DOCKER_RUN_ARGS+=( "$REDIS_IMAGE" redis-server --requirepass "$REDIS_PASSWORD" )
else
  DOCKER_RUN_ARGS+=( "$REDIS_IMAGE" )
fi

# Start container
$DOCKER_CMD run "${DOCKER_RUN_ARGS[@]}" && echo "Redis container '$REDIS_CONTAINER_NAME' was successfully created"

# Give container a moment to start
sleep 2

# Verify with redis-cli if available
if command -v redis-cli >/dev/null 2>&1; then
  if redis-cli -p "$REDIS_PORT" -a "$REDIS_PASSWORD" ping 2>/dev/null | grep -q PONG; then
    echo "Redis is reachable (PONG)"
  else
    echo "Warning: Redis not responding to PING. The container may still be starting or misconfigured."
  fi
else
  echo "redis-cli not installed; skipping health check."
fi

# Provide information
echo "Redis is now available:"
echo "  - Server: localhost:$REDIS_PORT"
if [ -n "$REDIS_PASSWORD" ]; then
  echo "  - Password: $REDIS_PASSWORD"
else
  echo "  - Password: (none)"
fi
