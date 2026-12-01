# Especificación de Seguridad Firestore (Phase 0 TDD)

## 1. Invariantes de Datos
1. **Aislamiento de PII (Propietario Único)**: Ningún usuario autenticado o anónimo puede leer, listar ni modificar el documento `/users/{userId}` ni las sesiones `/users/{userId}/sessions/{sessionId}` de otro usuario (`request.auth.uid == userId` y `email_verified == true` obligatorio).
2. **Integridad de Identidad y Padre**: Toda sesión `/users/{userId}/sessions/{sessionId}` debe tener `uid == request.auth.uid`, `id == sessionId`, y el documento padre `/users/{userId}` debe existir en Firestore.
3. **Integridad Temporal y Campos Inmutables**: `createdAt` (en `/users/{userId}`) y `startedAt` (en sesiones) deben ser exactamente `request.time` al crear y nunca pueden alterarse al actualizar. `updatedAt` debe ser `request.time`.
4. **Bloqueo de Estado Terminal**: Una sesión con `status == 'completed'` no admite ninguna modificación posterior.
5. **Control Volumétrico y Cero Campos Fantasma**: Todos los documentos y mapas anidados validan claves permitidas (`hasOnly`) y límites máximos de tamaño en cadenas y listas (`badges <= 10`, `categoriesPracticed <= 7`, `activities <= 30`, `activityLog <= 366`).

## 2. Los 12 Payloads Maliciosos ("Dirty Dozen")
1. **Unauthenticated Read (`/users/userA`)**: `auth = null` intenta `get` sobre `/users/userA` -> `PERMISSION_DENIED`.
2. **Cross-User Read (`/users/userA`)**: `auth = userB` intenta `get` sobre `/users/userA` (fuga de PII) -> `PERMISSION_DENIED`.
3. **Blanket User List (`/users`)**: `auth = userA` intenta `list` sobre `/users` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: `auth = { uid: 'userA', token: { email_verified: false } }` intenta `create` en `/users/userA` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: `auth = userA` intenta `create` en `/users/userA` con `uid: 'userB'` -> `PERMISSION_DENIED`.
6. **Ghost Field Injection (Shadow Update)**: `auth = userA` intenta `create` o `update` en `/users/userA` añadiendo `role: 'admin'` -> `PERMISSION_DENIED`.
7. **ID Poisoning (1.5KB Document ID)**: `auth = userA` intenta `create` en `/users/userA/sessions/<1500 chars>` -> `PERMISSION_DENIED`.
8. **Timestamp Forgery**: `auth = userA` intenta `create` en `/users/userA/sessions/sess_1` con `startedAt` distinto de `request.time` -> `PERMISSION_DENIED`.
9. **Immortal Field Mutation**: `auth = userA` intenta `update` en `/users/userA/sessions/sess_1` alterando `startedAt` o `uid` -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: `auth = userA` intenta `update` en una sesión que ya tiene `status: 'completed'` -> `PERMISSION_DENIED`.
11. **Array Bounds Exhaustion**: `auth = userA` intenta escribir `activities` con 35 elementos (> límite 30) -> `PERMISSION_DENIED`.
12. **Orphaned Session Creation**: `auth = userA` intenta crear `/users/userA/sessions/sess_1` sin existir el documento padre `/users/userA` -> `PERMISSION_DENIED`.
