


# AuthCore

A production-oriented authentication microservice built with
Node.js, Express.js and MongoDB.

## Features

- REST API architecture
- Secure HTTP headers
- Centralized error handling
- Structured HTTP request logging
- Versioned API structure
- Health-check endpoint

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Redis
- JWT
- Docker

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd authcore
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

### 4. Start development server

```bash
npm run dev
```

## Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Service health |
| GET | /api/v1 | API information |

## License

MIT
