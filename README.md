<div align="center">

  # PlaneBook

  **Planes are cool. We love planes.**

  ![Node](https://img.shields.io/badge/node-%3E%3D23-green)
  ![Stack](https://img.shields.io/badge/stack-Express%20%2B%20React-blueviolet)
  ![License](https://img.shields.io/badge/license-MIT-blue.svg)
</div>

---

## Features

- **Planes**: We have planes ’cause they are cool cool cool

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v23 or higher
- [npm](https://www.npmjs.com/)

### 1. Install dependencies

#### Root Project

```bash
npm run install
```

#### Frontend / Backend module

```bash
npm run install:all
```

### 2. Configure environment

Copy the example env file and set your session secret:

```bash
cp .env.example .env
```

Then open `.env` and update:

```env
SESSION_SECRET="your-own-secret-key"
```

### 3. Run the app

```bash
npm run dev
```

Open your browser at **http://localhost:5173/**

---

## Scripts

| Command         | Description                                    |
|-----------------|------------------------------------------------|
| `npm run dev`   | Start frontend and backend in development mode |
| `npm run build` | Build the frontend for production              |

---

## Tech Stack

| Layer    | Technology                  |
| -------- | --------------------------- |
| Frontend | React, Vite                 |
| Backend  | Node.js, Express            |
| Database | SQLite                      |
| Auth     | express-session, bcrypt     |
