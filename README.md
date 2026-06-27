# Academic Chatbot

A full-stack academic chatbot with a React client and an Express/MongoDB backend.

## Project Structure

- `client/` - Vite + React frontend
- `server/` - Express API, MongoDB models, and auth middleware

## Prerequisites

- Node.js 18 or newer
- MongoDB connection string

## Environment Variables

Create a `.env` file in `server/` with:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

## Install

Install dependencies in both apps:

```bash
cd client
npm install

cd ../server
npm install
```

## Run Locally

Start the backend:

```bash
cd server
node server.js
```

Start the frontend in a separate terminal:

```bash
cd client
npm run dev
```

## Optional Seed Script

If you want to seed the database, run:

```bash
cd server
node seed.js
```

## Available Client Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - create a production build
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build
