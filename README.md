# MyMedia

MyMedia is a full-stack personal entertainment management
application that allows users to discover, organise, track,
and analyse their entertainment library.

The application integrates with The Movie Database (TMDB)
to provide movie and television discovery, while supporting
a local catalogue for movies, TV shows, books, music, and games.

## Features

- User registration and JWT-based authentication
- Movie and television discovery through the TMDB API
- Search, filtering, sorting, and pagination
- Personal entertainment library
- Progress tracking and custom ratings
- Personal notes and favourites
- Custom media collections
- Interactive dashboard and statistics
- Automatically recorded activity history
- Profile editing and password management
- Responsive dark-themed interface
- Route-based lazy loading and code splitting

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, Lucide React |
| Routing | React Router |
| Visualisation | Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| External API | TMDB |
| Security | Helmet, CORS, Express Rate Limit |
| Version Control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP / JSON| B[Express REST API]
    B --> C[Authentication Middleware]
    C --> D[Controllers]
    D --> E[Service Layer]
    E --> F[(PostgreSQL)]
    E --> G[TMDB API]
    F --> H[Activity History Triggers]
```

The application follows a layered architecture that separates
presentation, routing, business logic, and database access.

## Project Structure

```text
mymedia/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── server.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       ├── types/
│       └── utils/
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── indexes.sql
│   └── migrations/
├── docs/
└── README.md
```

## Database Design

The relational database includes:

- Users
- Media items
- User libraries
- Genres
- Media genres
- Collections
- Collection items
- Reviews
- Activity history

The database uses primary keys, foreign keys, unique
constraints, check constraints, indexes, and database
triggers to maintain data integrity.

Activity history is automatically generated through
PostgreSQL triggers when supported library and collection
operations occur.

## API Overview

| Endpoint | Purpose |
|---|---|
| /api/health | Database connectivity |
| /api/auth | Authentication |
| /api/media | Local media catalogue |
| /api/tmdb | External media discovery |
| /api/import | External media import |
| /api/library | Personal library management |
| /api/collections | Collection management |
| /api/statistics | User statistics |
| /api/activity | Activity history |
| /api/account | Account management |

Protected endpoints require a valid Bearer token.

## Getting Started

### Prerequisites

- Node.js 24
- npm
- PostgreSQL
- Git
- TMDB API read access token

### 1. Database Setup

Create a PostgreSQL database named mymedia.

Execute the SQL scripts using pgAdmin or psql:

1. database/schema.sql
2. database/indexes.sql
3. database/migrations/001_extend_user_libraries.sql
4. database/migrations/002_create_collections.sql
5. database/migrations/003_extend_activity_history.sql

The seed.sql file contains optional development sample data.

Review the scripts before running them against an existing
database. These instructions are intended for a fresh
development database.

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Configure the environment variables in .env.

Generate a secure JWT secret:

```bash
openssl rand -hex 64
```

Start the development server:

```bash
npm run dev
```

Backend URL: http://localhost:3000

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend URL: http://localhost:5173

## Environment Variables

### Backend

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| DB_HOST | PostgreSQL hostname |
| DB_PORT | PostgreSQL port |
| DB_NAME | Database name |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| TMDB_ACCESS_TOKEN | TMDB read access token |
| JWT_SECRET | JWT signing secret |
| JWT_EXPIRES_IN | Token expiration period |
| FRONTEND_URL | Allowed frontend origin |

### Frontend

| Variable | Purpose |
|---|---|
| VITE_API_BASE_URL | Backend API base URL |

Never commit actual environment files or credentials.

## Build Verification

Backend:

```bash
cd backend
npx tsc --noEmit
npm run build
```

Frontend:

```bash
cd frontend
npm run build
```

## Security

- Password hashing using bcrypt
- JWT-based authentication
- User-scoped resource access
- Parameterised SQL queries
- Server-side input validation
- Authentication rate limiting
- General API rate limiting
- HTTP security headers
- Configurable CORS
- Environment-based secret management

## Performance

- Route-based code splitting
- React lazy loading and Suspense
- Debounced search
- Server-side pagination
- PostgreSQL indexes
- Parallel statistics queries
- Lazy-loaded chart dependencies

Route-based code splitting reduced the main JavaScript
bundle from approximately 840 kB to 276 kB in a local
production build.

## Future Improvements

- Automated integration and end-to-end testing
- Continuous integration and deployment
- Cloud hosting
- Session revocation and refresh token management
- Additional external media providers
- Advanced recommendations
- Mobile application support

## Project Status

Core functionality implemented.

The application is designed as a personal software
engineering portfolio project. Public deployment and
production infrastructure are future improvements.

## Acknowledgements

This product uses the TMDB API but is not endorsed
or certified by TMDB.

https://www.themoviedb.org/

## Author

Shuairan Bi (Oliver)

Software Engineering Student
