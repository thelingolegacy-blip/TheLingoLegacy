FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends bash git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY . .
ENV GATE_G02_HOLD=true
CMD ["bash", "scripts/verify-wave1-ci.sh", "--skip-g02"]
