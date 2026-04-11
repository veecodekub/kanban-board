# Kanban Board

A full-stack Kanban board application for managing tasks with boards, columns, and cards. Built with Next.js, React, and PostgreSQL.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Framework  | Next.js 16 (App Router)             |
| UI         | React 19, Tailwind CSS 4, shadcn/ui |
| Database   | PostgreSQL (Neon Serverless)         |
| ORM        | Drizzle ORM                          |
| Language   | TypeScript 5                         |
| Icons      | Lucide React                         |
| Fonts      | Geist (Sans & Mono)                 |

## Project Structure

```
kanban-board/
├── src/
│   ├── app/                  # Next.js App Router pages & API routes
│   │   ├── layout.tsx        # Root layout (fonts, global styles)
│   │   ├── page.tsx          # Home page
│   │   └── globals.css       # Tailwind CSS global styles
│   ├── components/
│   │   └── ui/
│   │       └── button.tsx    # Button component (shadcn/ui)
│   ├── db/
│   │   ├── index.ts          # Database client (Neon + Drizzle)
│   │   └── schema.ts         # Database schema definitions
│   └── lib/
│       └── utils.ts          # Utility functions (cn helper)
├── drizzle/                  # Database migrations
│   ├── 0000_tiny_mandroid.sql
│   └── meta/                 # Migration metadata
├── public/                   # Static assets
├── drizzle.config.ts         # Drizzle ORM configuration
├── next.config.ts            # Next.js configuration
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A PostgreSQL database (recommended: [Neon](https://neon.tech))

### Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/veecodekub/kanban-board.git
   cd kanban-board
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your database connection string:

   ```
   DATABASE_URL=postgresql://user:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
   ```

4. **Run database migrations:**

   ```bash
   npm run db:migrate
   ```

5. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable       | Required | Description                                      |
|----------------|----------|--------------------------------------------------|
| `DATABASE_URL` | Yes      | PostgreSQL connection string (Neon format with `?sslmode=require`) |

## NPM Scripts

| Command            | Description                              |
|--------------------|------------------------------------------|
| `npm run dev`      | Start development server (port 3000)     |
| `npm run build`    | Create production build                  |
| `npm run start`    | Run production server                    |
| `npm run lint`     | Run ESLint                               |
| `npm run db:generate` | Generate new migration from schema changes |
| `npm run db:migrate`  | Run pending database migrations          |
| `npm run db:push`     | Push schema directly to database (dev)   |
| `npm run db:studio`   | Open Drizzle Studio (database GUI)       |

## Database Schema

The application uses 4 tables with the following relationships:

```
users 1──* boards 1──* columns 1──* cards
  │                                    │
  └──────────── assignee (optional) ───┘
```

### Tables

#### `users`

| Column        | Type                      | Constraints              |
|---------------|---------------------------|--------------------------|
| `id`          | `uuid`                    | PK, auto-generated       |
| `name`        | `varchar(255)`            | NOT NULL                 |
| `email`       | `varchar(255)`            | NOT NULL, UNIQUE         |
| `password_hash` | `text`                  | NOT NULL                 |
| `avatar_url`  | `text`                    | nullable                 |
| `created_at`  | `timestamp with time zone`| NOT NULL, default `now()`|
| `updated_at`  | `timestamp with time zone`| NOT NULL, default `now()`|

#### `boards`

| Column        | Type                      | Constraints                          |
|---------------|---------------------------|--------------------------------------|
| `id`          | `uuid`                    | PK, auto-generated                   |
| `name`        | `varchar(255)`            | NOT NULL                             |
| `description` | `text`                    | nullable                             |
| `owner_id`    | `uuid`                    | NOT NULL, FK -> `users.id` (CASCADE) |
| `created_at`  | `timestamp with time zone`| NOT NULL, default `now()`            |
| `updated_at`  | `timestamp with time zone`| NOT NULL, default `now()`            |

#### `columns`

| Column        | Type                      | Constraints                           |
|---------------|---------------------------|---------------------------------------|
| `id`          | `uuid`                    | PK, auto-generated                    |
| `name`        | `varchar(255)`            | NOT NULL                              |
| `position`    | `integer`                 | NOT NULL, default `0`                 |
| `board_id`    | `uuid`                    | NOT NULL, FK -> `boards.id` (CASCADE) |
| `created_at`  | `timestamp with time zone`| NOT NULL, default `now()`             |
| `updated_at`  | `timestamp with time zone`| NOT NULL, default `now()`             |

#### `cards`

| Column        | Type                      | Constraints                              |
|---------------|---------------------------|------------------------------------------|
| `id`          | `uuid`                    | PK, auto-generated                       |
| `title`       | `varchar(255)`            | NOT NULL                                 |
| `description` | `text`                    | nullable                                 |
| `position`    | `integer`                 | NOT NULL, default `0`                    |
| `column_id`   | `uuid`                    | NOT NULL, FK -> `columns.id` (CASCADE)   |
| `assignee_id` | `uuid`                    | nullable, FK -> `users.id` (SET NULL)    |
| `created_at`  | `timestamp with time zone`| NOT NULL, default `now()`                |
| `updated_at`  | `timestamp with time zone`| NOT NULL, default `now()`                |

### Foreign Key Behavior

| Relationship              | On Delete   |
|---------------------------|-------------|
| `boards.owner_id` -> `users.id`     | CASCADE  |
| `columns.board_id` -> `boards.id`   | CASCADE  |
| `cards.column_id` -> `columns.id`   | CASCADE  |
| `cards.assignee_id` -> `users.id`   | SET NULL |

### Working with Migrations

Generate a new migration after modifying `src/db/schema.ts`:

```bash
npm run db:generate
```

Apply migrations to the database:

```bash
npm run db:migrate
```

For quick schema sync during development (skips migration files):

```bash
npm run db:push
```

Browse your data with Drizzle Studio:

```bash
npm run db:studio
```

## API Documentation

The application uses Next.js App Router API routes (`src/app/api/`). Below are the planned REST API endpoints based on the database schema.

### Users

#### `POST /api/users` - Register a new user

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

**Response `201 Created`:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "avatarUrl": null,
  "createdAt": "2026-04-11T10:00:00.000Z"
}
```

#### `GET /api/users/:id` - Get user profile

**Response `200 OK`:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "avatarUrl": null,
  "createdAt": "2026-04-11T10:00:00.000Z"
}
```

### Boards

#### `GET /api/boards` - List boards for the authenticated user

**Response `200 OK`:**
```json
[
  {
    "id": "board-uuid",
    "name": "My Project",
    "description": "Project tasks",
    "ownerId": "user-uuid",
    "createdAt": "2026-04-11T10:00:00.000Z",
    "updatedAt": "2026-04-11T10:00:00.000Z"
  }
]
```

#### `POST /api/boards` - Create a new board

**Request Body:**
```json
{
  "name": "My Project",
  "description": "Project tasks"
}
```

**Response `201 Created`:**
```json
{
  "id": "board-uuid",
  "name": "My Project",
  "description": "Project tasks",
  "ownerId": "user-uuid",
  "createdAt": "2026-04-11T10:00:00.000Z",
  "updatedAt": "2026-04-11T10:00:00.000Z"
}
```

#### `GET /api/boards/:id` - Get a board with its columns and cards

**Response `200 OK`:**
```json
{
  "id": "board-uuid",
  "name": "My Project",
  "description": "Project tasks",
  "ownerId": "user-uuid",
  "columns": [
    {
      "id": "column-uuid",
      "name": "To Do",
      "position": 0,
      "cards": [
        {
          "id": "card-uuid",
          "title": "Implement login",
          "description": "Add login page",
          "position": 0,
          "assigneeId": "user-uuid"
        }
      ]
    }
  ]
}
```

#### `PATCH /api/boards/:id` - Update a board

**Request Body:**
```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

#### `DELETE /api/boards/:id` - Delete a board

**Response `204 No Content`**

> Deleting a board cascades to all its columns and cards.

### Columns

#### `POST /api/boards/:boardId/columns` - Create a column

**Request Body:**
```json
{
  "name": "In Progress",
  "position": 1
}
```

**Response `201 Created`:**
```json
{
  "id": "column-uuid",
  "name": "In Progress",
  "position": 1,
  "boardId": "board-uuid",
  "createdAt": "2026-04-11T10:00:00.000Z",
  "updatedAt": "2026-04-11T10:00:00.000Z"
}
```

#### `PATCH /api/boards/:boardId/columns/:id` - Update a column

**Request Body:**
```json
{
  "name": "Done",
  "position": 2
}
```

#### `DELETE /api/boards/:boardId/columns/:id` - Delete a column

**Response `204 No Content`**

> Deleting a column cascades to all its cards.

### Cards

#### `POST /api/boards/:boardId/columns/:columnId/cards` - Create a card

**Request Body:**
```json
{
  "title": "Fix login bug",
  "description": "Users can't log in with email",
  "position": 0,
  "assigneeId": "user-uuid"
}
```

**Response `201 Created`:**
```json
{
  "id": "card-uuid",
  "title": "Fix login bug",
  "description": "Users can't log in with email",
  "position": 0,
  "columnId": "column-uuid",
  "assigneeId": "user-uuid",
  "createdAt": "2026-04-11T10:00:00.000Z",
  "updatedAt": "2026-04-11T10:00:00.000Z"
}
```

#### `PATCH /api/cards/:id` - Update a card (title, description, position, column, assignee)

**Request Body:**
```json
{
  "title": "Fix login bug (urgent)",
  "columnId": "new-column-uuid",
  "position": 0
}
```

> Moving a card between columns: set `columnId` to the target column and `position` to the desired index.

#### `DELETE /api/cards/:id` - Delete a card

**Response `204 No Content`**

### Common Error Responses

| Status | Description          | Example Body                                  |
|--------|----------------------|-----------------------------------------------|
| `400`  | Bad Request          | `{ "error": "Validation failed", "details": [...] }` |
| `401`  | Unauthorized         | `{ "error": "Authentication required" }`      |
| `403`  | Forbidden            | `{ "error": "Not authorized to access this resource" }` |
| `404`  | Not Found            | `{ "error": "Board not found" }`              |
| `500`  | Internal Server Error| `{ "error": "Internal server error" }`        |

### cURL Examples

**Create a board:**
```bash
curl -X POST http://localhost:3000/api/boards \
  -H "Content-Type: application/json" \
  -d '{"name": "Sprint 1", "description": "Sprint 1 tasks"}'
```

**List boards:**
```bash
curl http://localhost:3000/api/boards
```

**Create a column:**
```bash
curl -X POST http://localhost:3000/api/boards/{boardId}/columns \
  -H "Content-Type: application/json" \
  -d '{"name": "To Do", "position": 0}'
```

**Create a card:**
```bash
curl -X POST http://localhost:3000/api/boards/{boardId}/columns/{columnId}/cards \
  -H "Content-Type: application/json" \
  -d '{"title": "Implement feature X", "description": "Details here", "position": 0}'
```

**Move a card to another column:**
```bash
curl -X PATCH http://localhost:3000/api/cards/{cardId} \
  -H "Content-Type: application/json" \
  -d '{"columnId": "target-column-uuid", "position": 0}'
```

**Delete a board:**
```bash
curl -X DELETE http://localhost:3000/api/boards/{boardId}
```

## Components

### Button

Located at `src/components/ui/button.tsx`. Built on Base UI's Button primitive with CVA styling.

**Variants:** `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`

**Sizes:** `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

**Usage:**
```tsx
import { Button } from "@/components/ui/button";

// Default button
<Button>Click me</Button>

// Outline variant, small size
<Button variant="outline" size="sm">Cancel</Button>

// Destructive action
<Button variant="destructive">Delete</Button>

// Icon button
<Button variant="ghost" size="icon">
  <TrashIcon />
</Button>
```

## Deployment

### Vercel (Recommended)

1. Push the repository to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Set the `DATABASE_URL` environment variable in Vercel project settings
4. Deploy

### Manual

```bash
npm run build
npm run start
```

Ensure `DATABASE_URL` is set in the environment before starting.
