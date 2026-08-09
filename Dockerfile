FROM python:3.11-slim

# Install system dependencies (git for possible repo cloning) and clean up afterwards
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*

# Set a non‑root user for safety
ARG UID=1000
ARG GID=1000
RUN addgroup --gid $GID appgroup && \
    adduser --uid $UID --gid $GID --disabled-password --gecos "" appuser
USER appuser

WORKDIR /app

# Copy the project source (excluding heavy dirs via .dockerignore)
COPY . /app

# Install graphify (the CLI wrapper) and its dependencies
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir graphifyy
