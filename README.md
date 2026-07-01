# Plataforma Web de Fidelizacion para Restaurantes

Aplicacion SaaS multi-restaurante construida con Next.js, TypeScript, TailwindCSS, componentes estilo shadcn/ui, Supabase, React Query-ready y Zustand.

## Ejecutar

```bash
npm install
npm run dev
```

Abrir `http://localhost:3000`.

## Rutas principales

- `/auth` Inicio de sesion y registro por email.
- `/` App cliente gamificada.
- `/challenges` Misiones diarias, semanales y mensuales.
- `/rewards` Canje de recompensas con codigo unico.
- `/achievements` Logros bloqueados y desbloqueados.
- `/profile` Perfil del usuario.
- `/admin` Dashboard administrativo.
- `/admin/validate` Validacion de codigos por empleados.
- `/admin/missions` CRUD demo de misiones.
- `/admin/rewards` CRUD demo de recompensas.
- `/admin/levels` Gestion de niveles.
- `/admin/achievements` Gestion de logros.
- `/admin/brand` Personalizacion visual de restaurante.

## Supabase

1. Crear un proyecto en Supabase.
2. Ejecutar `supabase/schema.sql` en SQL Editor.
3. Copiar `.env.example` a `.env.local` y completar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Para crear las cuentas de staff, completar `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD` y `EMPLOYEE_PASSWORD`, luego ejecutar:

```bash
npm run bootstrap:supabase
```

El registro de clientes usa Supabase Auth con email y contrasena. Al iniciar sesion, si el perfil no existe, la app crea un perfil `customer` en `profiles` usando las politicas RLS del esquema.

La app conserva datos de demostracion en Zustand para misiones, recompensas y canjes, mientras Auth y perfiles ya usan Supabase.
