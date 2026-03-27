# Node.js Sample App

A lightweight Node.js HTTP server that displays real-time system information — CPU usage, memory stats, hostname, platform, and more — through a clean dark-themed dashboard.

## Features

- **System dashboard** at `GET /` — live CPU & memory metrics rendered from an HTML template
- **Health check** at `GET /health` — returns JSON status, uptime, and timestamp
- Zero external dependencies — uses only Node.js built-in modules (`http`, `fs`, `os`, `path`)

## Project Structure

```
.
├── index.js          # HTTP server and request handling
├── views/
│   └── index.html    # HTML template with {{placeholder}} tokens
├── .env              # Environment variables (PORT, etc.)
├── Dockerfile
├── .dockerignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20 or higher

### Run the server

```bash
npm install
node index.js
```

The server starts on port **3000** by default.

### Custom port

Set `PORT` in a `.env` file at the project root:

```
PORT=8080
```

Or pass it inline:

```bash
PORT=8080 node index.js
```

## Docker

### Build the image

```bash
docker build -t node-sample-app .
```

### Run the container

```bash
docker run -p 3000:3000 node-sample-app
```

To use a custom port, override `PORT` at runtime with `-e`. The `-p` mapping must match the value you pass:

```bash
docker run -e PORT=8080 -p 8080:8080 node-sample-app
```

> **Note:** `EXPOSE 3000` in the Dockerfile is just documentation. The app always binds to whatever `PORT` is set to at runtime via `-e PORT`.

## Endpoints

| Method | Path      | Description                                      |
|--------|-----------|--------------------------------------------------|
| GET    | `/`       | HTML dashboard with CPU, memory, and system info |
| GET    | `/health` | JSON health check with uptime and timestamp      |

### Example health check response

```json
{
  "status": "ok",
  "message": "service is healthy",
  "uptime": "42.31s",
  "timestamp": "2026-03-27T10:00:00.000Z"
}
```

## How It Works

`index.js` reads `views/index.html` on each request and replaces `{{placeholder}}` tokens with live system data before sending the response. No templating library is required — a simple regex replace handles substitution.

## License

ISC
