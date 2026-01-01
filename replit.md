# replit.md

## Overview

This is a full-stack TypeScript web application featuring a React frontend and Express backend with PostgreSQL database. The application implements a basic authentication system with JWT-based login functionality. It uses a monorepo structure with shared code between client and server, built on modern tooling including Vite, Drizzle ORM, and shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with hot module replacement
- **Form Handling**: React Hook Form with Zod validation

The frontend lives in the `client/` directory with a standard React SPA structure. Components are organized under `client/src/components/ui/` for reusable UI primitives.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **Authentication**: JWT tokens with hardcoded admin/admin credentials for development
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas
- **Database**: PostgreSQL with Drizzle ORM

The backend is in `server/` with clear separation:
- `server/index.ts` - Application entry point and middleware setup
- `server/routes.ts` - API route handlers
- `server/storage.ts` - Database access layer (repository pattern)
- `server/db.ts` - Database connection configuration

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `shared/schema.ts` - Drizzle database schemas and Zod validation types
- `shared/routes.ts` - API route definitions with input/output schemas

### Build System
- Development: Vite dev server with Express backend proxying
- Production: esbuild bundles server code, Vite builds client to `dist/public`
- The build script selectively bundles certain dependencies to reduce cold start times

### Database Schema
Currently implements a simple `users` table:
- `id`: Serial primary key
- `username`: Unique text field
- `password`: Text field

Schema changes are managed via Drizzle Kit with `npm run db:push`.

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but not currently used)

### Authentication
- **jsonwebtoken**: JWT token generation and verification
- Secret key is hardcoded as `super-secret-key-change-this-in-production` (needs production configuration)

### Third-Party Libraries
- **@tanstack/react-query**: Async state management for API calls
- **zod**: Runtime type validation shared between client and server
- **date-fns**: Date manipulation utilities
- **lucide-react**: Icon library

### Development Tools
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner for Replit environment
- **Vite**: Frontend build and dev server
- **esbuild**: Server bundling for production