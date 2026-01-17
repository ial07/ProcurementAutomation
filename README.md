# AI Procurement Agent

Automate internal procurement processes using AI. Built with Next.js App Router, TypeScript, Supabase, and TanStack Query.

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Supabase account

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Configure your Supabase credentials in .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/                    # Next.js App Router (routing layer)
│   ├── (auth)/             # Auth route group (login, etc.)
│   ├── (dashboard)/        # Protected dashboard routes
│   ├── api/                # API Route handlers
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing page
│
├── components/             # UI Layer
│   ├── ui/                 # shadcn/ui primitives
│   ├── layout/             # Layout components
│   ├── forms/              # Form components
│   └── shared/             # Shared components
│
├── application/            # Application Layer
│   ├── hooks/              # TanStack Query hooks
│   ├── actions/            # Server Actions
│   └── use-cases/          # Business use case orchestration
│
├── domain/                 # Domain Layer
│   ├── entities/           # TypeScript entity types
│   ├── validators/         # Zod validation schemas
│   └── rules/              # Business rule functions
│
├── data/                   # Data Access Layer
│   ├── repositories/       # Database access patterns
│   └── mappers/            # Entity <-> DB mappers
│
├── services/               # External Services Layer
│   ├── ai/                 # LLM integration
│   ├── storage/            # File storage
│   └── email/              # Notifications
│
├── lib/                    # Shared Utilities
│   ├── supabase/           # Supabase clients
│   ├── auth/               # Authentication utilities
│   ├── utils.ts            # General utilities
│   └── constants.ts        # App constants
│
├── types/                  # Global TypeScript types
│
└── providers/              # React context providers
```

## Architecture: Separation of Concerns

### UI Layer (`components/`)

- Pure presentation components
- No business logic
- Receives data via props
- Uses shadcn/ui primitives

### Application Layer (`application/`)

- Orchestrates use cases
- TanStack Query hooks for data fetching
- Server Actions for mutations
- Coordinates between UI and domain

### Domain Layer (`domain/`)

- Business entities and types
- Validation schemas (Zod)
- Business rules and logic
- Framework-agnostic

### Data Access Layer (`data/`)

- Repository pattern for DB access
- Abstracts Supabase queries
- Entity mapping

### Services Layer (`services/`)

- External integrations (AI, storage)
- Isolated from business logic
- Easily swappable implementations

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **UI**: shadcn/ui + Tailwind CSS
- **Data Fetching**: TanStack Query
- **Validation**: Zod
- **Auth**: Custom (JWT + bcrypt)
- **Deployment**: Vercel

## License

MIT
