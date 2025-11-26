# repro-fastify-plugins-esm-ts

A minimal reproduction demonstrating that **Fastify plugin type augmentation does not work inside pnpm workspaces**.

## The Problem

When using Fastify plugins (like `@fastify/cookie`) that augment the `FastifyRequest` type, the type augmentation works correctly in a standalone project but **fails** when the same code is moved into a pnpm workspace.

Plugins like `@fastify/cookie` extend the `FastifyRequest` interface to add properties like `cookies` and methods like `unsignCookie()`. In a pnpm workspace, TypeScript cannot resolve these augmented types, resulting in errors.

## Reproducing the Issue

```bash
cd apps/my-app
pnpm tsc
```

You'll see these TypeScript errors:

```
src/routes/session.ts:7:33 - error TS2339: Property 'cookies' does not exist on type 'FastifyRequest<...>'.

7   const sessionCookie = request.cookies.__session;
                                  ~~~~~~~

src/routes/session.ts:13:28 - error TS2339: Property 'unsignCookie' does not exist on type 'FastifyRequest<...>'.

13   const unsigned = request.unsignCookie(sessionCookie);
                              ~~~~~~~~~~~~

Found 2 errors in the same file, starting at: src/routes/session.ts:7
```

## Project Structure

```
.
├── apps/
│   └── my-app/
│       ├── src/
│       │   ├── server.ts       # Registers @fastify/cookie plugin
│       │   └── routes/
│       │       └── session.ts  # Uses request.cookies and request.unsignCookie()
│       ├── package.json
│       └── tsconfig.json
├── package.json
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

## What Should Work

The `@fastify/cookie` package exports type augmentation that extends `FastifyRequest`:

```typescript
// In @fastify/cookie's type definitions
declare module 'fastify' {
  interface FastifyRequest {
    cookies: { [cookieName: string]: string | undefined };
    unsignCookie(value: string): UnsignResult;
    // ... other augmented properties
  }
}
```

Importing `@fastify/cookie` (even as a side-effect import) should make these types available:

```typescript
import '@fastify/cookie';
import type { FastifyInstance } from 'fastify';

export async function sessionRoute(server: FastifyInstance) {
  server.get('/session', async (request, reply) => {
    // These should be typed correctly but aren't in pnpm workspace:
    const sessionCookie = request.cookies.__session;
    const unsigned = request.unsignCookie(sessionCookie);
  });
}
```

## Environment

- Node.js: v24.x
- pnpm: v10.23.0
- TypeScript: v5.9.3
- Fastify: v5.6.x
- @fastify/cookie: v11.0.2

## Notes

- The same code works correctly **without** a pnpm workspace (single package, no `pnpm-workspace.yaml`)
- This issue appears to be related to how pnpm hoists dependencies and how TypeScript resolves module augmentations across workspace boundaries
