FROM python:3.11-slim

# Install system dependencies (git for possible repo cloning) and clean up afterwards
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*

# Set a non‑root user for safety
ARG UID=1000
ARG GID=1000
RUN addgroup --gid $GID appgroup && \
    adduser --uid $UID --gid $GID --disabled-password --gecos "" appuser
WORKDIR /app

# Install graphify (the CLI wrapper) and its dependencies as root for global path availability
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir graphifyy

# Copy the project source (excluding heavy dirs via .dockerignore)
COPY . /app

USER appuser

ENTRYPOINT ["graphify"]
CMD ["."]
