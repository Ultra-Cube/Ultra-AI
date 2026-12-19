# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
# ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
# ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
# ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
# ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
# ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
# ║                                                                          ║
# ║ Project   : Ultra AI — Proprietary AI Platform                           ║
# ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
# ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
# ║ GitHub Org: github.com/Ultra-Cube                                        ║
# ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
# ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
# ║ [UCUBETECH-COPYRIGHT]                                                    ║
# ║                                                                          ║
# ╚══════════════════════════════════════════════════════════════════════════╝

# Open WebUI with the Ultra AI control loader, custom CSS, branding and tools baked in.
# Mirrors the bind mounts of the `open-webui` service in control/config/docker/docker-compose.yml
# (same base image/tag). Not baked in: the open-webui-data volume and ./open-webui/functions,
# which compose mounts under /app/backend/data (runtime data directory).
# Build (context = this directory):
#   docker build -t ghcr.io/ultra-cube/ultra-ai-openwebui:dev control/config/docker/open-webui
ARG OPENWEBUI_TAG=latest
FROM ghcr.io/open-webui/open-webui:${OPENWEBUI_TAG}

ARG VERSION=dev
LABEL org.opencontainers.image.source="https://github.com/Ultra-Cube/Ultra-AI" \
      org.opencontainers.image.title="Ultra AI Open WebUI" \
      org.opencontainers.image.description="Open WebUI with the Ultra AI control loader, branding and tools" \
      org.opencontainers.image.vendor="Ultra Cube Tech" \
      org.opencontainers.image.version="${VERSION}"

# Ultra control navigation (rail button + in-app panel)
COPY --chmod=0644 custom.css loader.js /app/backend/open_webui/static/

# Ultra AI branding
COPY --chmod=0644 branding/logo.png \
     branding/favicon.png \
     branding/favicon.svg \
     branding/favicon.ico \
     branding/favicon-96x96.png \
     branding/apple-touch-icon.png \
     branding/splash.png \
     branding/splash-dark.png \
     branding/web-app-manifest-192x192.png \
     branding/web-app-manifest-512x512.png \
     /app/backend/open_webui/static/

# Tool sources (compose mounts ./open-webui/tools here)
COPY --chmod=0644 tools/ /opt/ultra-ai/tools/
