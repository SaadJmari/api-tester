# Endpoint

A lightweight API workbench for composing HTTP requests, inspecting responses, and keeping useful requests close at hand.

## Features

- Send `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` requests
- Add custom request headers and raw request bodies
- Inspect status, response headers, and response body
- Pretty-print JSON responses and copy response bodies
- Save, update, and reload request definitions
- Review recent request history and reload an earlier request
- Choose light or dark appearance

## Tech stack

- Next.js App Router and React
- TypeScript
- PostgreSQL with Prisma
- Tailwind CSS

## Requirements

- Node.js and npm
- PostgreSQL 16 or a compatible PostgreSQL database
- Docker Compose is optional for running a local database

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start PostgreSQL. To use the included Compose service:

   ```bash
   docker compose up -d db
   ```

3. Create a `.env` file in the project root and set `DATABASE_URL` to your PostgreSQL connection string. Use your own local database credentials; keep `.env` out of version control.

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   ```

4. Apply the Prisma migrations and generate the client:

   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

Open <http://localhost:3000>.

For an existing deployment database, configure `DATABASE_URL` in the deployment environment and apply checked-in migrations with:

```bash
npx prisma migrate deploy
```

## Project commands

| Command         | Purpose                      |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm run start` | Serve the production build   |
| `npm run lint`  | Run ESLint                   |
| `npm test`      | Run the Node test suite      |
