# RT-MSSU Digital Library System

## Overview

This is a full-stack library management system built for RT-MSSU (Ratan Tata Maharashtra State Skills University). The application provides a modern web interface for students, faculty, and library staff to manage books, loans, reservations, and study room bookings across multiple campus locations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a monolithic full-stack architecture with clear separation between client and server code:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom RT-MSSU brand colors
- **Build Tool**: Vite for development and production builds
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **API Design**: RESTful API structure

### Project Structure
```
├── client/          # Frontend React application
├── server/          # Backend Express server
├── shared/          # Shared TypeScript types and schemas
├── migrations/      # Database migration files
└── dist/           # Production build output
```

## Key Components

### Database Schema (shared/schema.ts)
- **Users**: Multi-role system (student, faculty, library_staff, admin) with campus association
- **Books**: Full catalog with categories, availability tracking, and multi-campus support
- **Loans**: Book borrowing system with due dates and renewal tracking
- **Reservations**: Book reservation system with status management
- **Categories**: Book categorization system
- **Study Rooms**: Campus-specific study room management
- **Room Bookings**: Study room reservation system

### Authentication & Authorization
- JWT token-based authentication stored in localStorage
- Role-based access control (student, faculty, library_staff, admin)
- Protected routes with middleware verification
- Password hashing using bcrypt

### Frontend Components
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Component Library**: Comprehensive UI components using Radix UI primitives
- **Brand Integration**: Custom RT-MSSU logo and university branding
- **Form Validation**: Client-side validation using Zod schemas
- **Error Handling**: Toast notifications and error boundaries

### Backend Services
- **Storage Layer**: Abstracted database operations through storage interface
- **API Routes**: RESTful endpoints for all major operations
- **Middleware**: Authentication, logging, and error handling
- **Database Connection**: Connection pooling with Neon Database

## Data Flow

1. **Client Requests**: Frontend makes HTTP requests to Express API endpoints
2. **Authentication**: JWT tokens validated on protected routes
3. **Data Processing**: Express routes process requests and interact with storage layer
4. **Database Operations**: Drizzle ORM handles SQL operations with PostgreSQL
5. **Response Handling**: Data returned to client and managed by TanStack Query
6. **UI Updates**: React components re-render based on query state changes

### Campus-Specific Operations
- Multi-campus support (Pune, Kharghar, Thane, Navi Mumbai, Nagpur)
- Campus-filtered book searches and availability
- Campus-specific study room management
- User association with specific campus locations

## External Dependencies

### Frontend Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form
- **UI Components**: Radix UI primitives, Lucide React icons
- **Styling**: Tailwind CSS, class-variance-authority, clsx
- **State Management**: TanStack React Query
- **Routing**: Wouter
- **Form Validation**: Zod, @hookform/resolvers
- **Date Handling**: date-fns

### Backend Dependencies
- **Server Framework**: Express.js
- **Database**: Drizzle ORM, @neondatabase/serverless
- **Authentication**: jsonwebtoken, bcrypt
- **Development**: TypeScript, tsx for development server
- **Build Tools**: esbuild for production builds

### Development Tools
- **Build System**: Vite with React plugin
- **TypeScript**: Full TypeScript support across the stack
- **Development Experience**: Hot module replacement, error overlays
- **Replit Integration**: Cartographer plugin and dev banner

## Deployment Strategy

### Development Environment
- **Dev Server**: Vite dev server with HMR for frontend
- **Backend Server**: tsx with hot reloading for Express server
- **Database**: Neon Database with connection pooling
- **Environment Variables**: DATABASE_URL and JWT_SECRET required

### Production Build
- **Frontend**: Vite builds to `dist/public/` directory
- **Backend**: esbuild bundles server code to `dist/index.js`
- **Static Serving**: Express serves built frontend files
- **Database Migrations**: Drizzle Kit handles schema migrations

### Key Build Scripts
- `npm run dev`: Start development servers
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run db:push`: Push database schema changes

The application is designed to be deployed on platforms that support Node.js applications with PostgreSQL databases, with Replit-specific optimizations included for the development environment.