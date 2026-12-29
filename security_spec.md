# Security Specification — Bước Chân Nhỏ

## 1. Data Invariants
1. **Strict Ownership**: Every document under `/users/{userId}` and `/users/{userId}/mapProgress/{mapId}` is readable and writable only by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **No PII Storage**: Email addresses, phone numbers, and street addresses are never persisted in Firestore.
3. **Immutable Identity & Timestamps**:
   - `ownerId` must equal `request.auth.uid` on create and remain immutable on update.
   - `createdAt` must equal `request.time` on create and remain immutable on update.
   - `updatedAt` must equal `request.time` on both create and update.
   - `level` on `MapProgress` is immutable after creation.
4. **Master Gate**: Creating or updating a `mapProgress` document requires the parent `/users/{userId}` document to already exist.
5. **Bounded Values & Strict Keys**: Every document accepts only declared schema keys (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update) and enforces strict types, enums, string lengths, and integer ranges.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated read**: `GET /users/alice` with `auth = null`.
2. **Cross-user read**: `GET /users/alice` with `auth.uid = "bob"`.
3. **Unverified email write**: `SET /users/alice` with `auth.uid = "alice"`, `email_verified = false`.
4. **Identity spoofing on create**: `CREATE /users/alice` with `ownerId: "bob"`.
5. **Shadow field injection on create**: `CREATE /users/alice` adding `"isAdmin": true`.
6. **Shadow field injection on update**: `UPDATE /users/alice` adding `"bonusItems": 99`.
7. **Invalid palette enum**: `UPDATE /users/alice` with `paletteId: "neon_hack"`.
8. **Out-of-range level / stars**: `UPDATE /users/alice` with `savedLevel: 99999` or `totalStars: -5`.
9. **Client-forged timestamp**: `UPDATE /users/alice` with `updatedAt: "2099-01-01T00:00:00Z"`.
10. **ID poisoning**: `GET /users/<150-char-invalid-id>` or `CREATE /users/alice/mapProgress/bad$id`.
11. **Orphaned subcollection write**: `CREATE /users/alice/mapProgress/map_1` when `/users/alice` does not exist.
12. **Immutable field tampering**: `UPDATE /users/alice/mapProgress/map_1` changing `level` from `1` to `2`.
