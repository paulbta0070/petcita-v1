# PetCita

Plataforma de gestión veterinaria para administrar citas, mascotas, clientes, urgencias, inventario, pagos y reseñas.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/petcita run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + wouter (routing) + TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle schema files (clients, pets, services, appointments, emergencies, inventory, reviews, payments)
- `lib/api-client-react/src/generated/` — Orval-generated React Query hooks
- `lib/api-zod/src/generated/` — Orval-generated Zod validators
- `artifacts/api-server/src/routes/` — Express route handlers (one file per domain)
- `artifacts/petcita/src/pages/` — React pages (Dashboard, Citas, Mascotas, Clientes, Urgencias, Inventario, Pagos, Resenas, Servicios)
- `artifacts/petcita/src/components/Layout.tsx` — Sidebar layout with navigation

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks + Zod validators. Never hand-write types that codegen produces.
- All pages in Spanish (veterinary clinic context: Citas, Mascotas, Clientes, etc.)
- Green veterinary color scheme: primary `172 66% 25%`, sidebar dark green `172 66% 20%`
- Emergencies and Reviews tables include denormalized `pet_name`/`client_name` columns for display without joins
- Appointments table does NOT have a `client_id` — client is derived via pet → client relationship

## Product

- **Dashboard**: Stats overview (citas hoy, urgencias, pacientes, ingresos), actividad reciente, estado del sistema
- **Citas**: Agendar y gestionar citas por fecha/estado
- **Mascotas**: Registro de pacientes con especie, raza, peso, dueño
- **Clientes**: Base de datos de dueños con historial de mascotas
- **Urgencias**: Casos de emergencia con severidad y estado
- **Inventario**: Control de stock con alertas de bajo inventario
- **Pagos**: Registro de pagos por cita o servicio
- **Reseñas**: Calificaciones y comentarios de clientes
- **Servicios**: Catálogo de servicios veterinarios con precios y duración

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Appointments table has no `client_id` — use pet_id → pets.client_id for client lookup
- Reviews requires `client_name` (not-null text) even when `client_id` is provided
- Emergencies requires both `pet_name` and `client_name` (denormalized, not-null)
- After any OpenAPI spec change, run codegen before using updated types
- Do NOT run `pnpm dev` at workspace root — use workflow restart instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
