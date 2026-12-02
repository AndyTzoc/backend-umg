# 001 — Gestión de Proveedores

## Resumen

Agregar una sección **Proveedores** a la aplicación de ejemplo UMG, disponible
solo para usuarios con sesión iniciada. Permite **listar**, **agregar** y
**eliminar** proveedores desde el panel (`/dashboard`) y desde la API.

## Motivación

El panel actual solo muestra los datos de la cuenta. Se necesita una opción
nueva que demuestre un CRUD completo sobre una entidad propia, sin tocar el
flujo de autenticación existente.

## Historias de usuario

1. Como usuario autenticado, quiero ver la lista de proveedores para saber
   cuáles están registrados.
2. Como usuario autenticado, quiero agregar un proveedor con su nombre y,
   opcionalmente, correo, teléfono y dirección.
3. Como usuario autenticado, quiero eliminar un proveedor que ya no uso.

## Alcance

### Backend (NestJS + TypeORM + MySQL)

- Nueva entidad `proveedores` con migración.
- Endpoints protegidos por el guard de sesión global:
  - `GET /proveedores` → lista ordenada por nombre (`200`).
  - `POST /proveedores` → crea un proveedor (`201`).
  - `DELETE /proveedores/:id` → elimina (`204`; `404` si no existe).
- Validación con Zod (`StandardSchemaValidationPipe`).

### Frontend (Next.js)

- Página `/dashboard/proveedores` protegida por sesión.
- Formulario para agregar proveedor con validación en el cliente.
- Lista con estado vacío, carga y eliminación.
- Enlace desde `/dashboard` hacia la nueva sección.

## Modelo de datos

| Campo       | Tipo            | Obligatorio | Notas                                   |
| ----------- | --------------- | ----------- | --------------------------------------- |
| `id`        | int unsigned PK | sí          | autoincremental                         |
| `nombre`    | varchar(120)    | sí          | 2–120 caracteres                        |
| `email`     | varchar(254)    | no          | válido, normalizado a minúsculas        |
| `telefono`  | varchar(30)     | no          |                                         |
| `direccion` | varchar(200)    | no          |                                         |
| `created_at`| datetime(3)     | sí          | por defecto `CURRENT_TIMESTAMP(3)`      |
| `updated_at`| datetime(3)     | sí          | se actualiza sola                       |

## Criterios de aceptación

- Sin sesión, `GET/POST/DELETE /proveedores` responde `401` y la página redirige a `/login`.
- Con sesión, se puede crear un proveedor y aparece en la lista.
- El nombre vacío o de menos de 2 caracteres se rechaza con `400`.
- Un correo con formato inválido se rechaza con `400`.
- Los campos opcionales vacíos se guardan como `null`.
- Eliminar un proveedor lo quita de la lista; eliminar uno inexistente da `404`.

## Fuera de alcance

- Edición de proveedores (queda para una siguiente iteración).
- Relación de proveedores con productos o inventario.
- Proveedores por usuario (la lista es compartida por el negocio).
