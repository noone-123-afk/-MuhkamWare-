# Musannaf (مصنّف) — Firestore Security Specification & TDD

## 1. Data Invariants
1. **Catalog Integrity (`products`)**: Only the verified store owner (`isAdmin()`) may create, modify, or delete products. Public visitors have read-only access. Every product must validate `slug`, `category` (`hr | clinic | accounting`), `status` (`available | in_progress | coming_soon`), bilingual text fields, `variants` map, and server timestamps (`createdAt`, `updatedAt`).
2. **Editorial Separation (`articles`)**: Public visitors may only read or list articles where `published == true`. Draft articles (`published == false`) are strictly restricted to the store owner.
3. **PII Isolation (`subscribers`, `custom_requests`, `contact_messages`)**: Public visitors can create new submissions (lead capture, launch notification, custom template requests, contact inquiries) with strict field whitelists, regex/length limits, and server timestamp checks (`createdAt == request.time`), but can NEVER read, list, update, or delete any submissions. Only the verified store owner can read, list, update status, or delete these records.
4. **Workflow State Enforcement**: Newly submitted `custom_requests` must begin with `status == 'new'`. Newly submitted `contact_messages` must begin with `status == 'unread'`.
5. **Admin Registry (`admins`)**: Only verified store owners can read or manage admin records; users cannot self-promote.
6. **Pre-Publish Checklists (`checklists`)**: Admin-only read/write persistence per template (`Musannaf_Jordan_Payroll_v3`). Enforces `templateId == checklistId`, strict 16-key boolean `items` map allowlist, `updatedBy == request.auth.uid`, and immutable `createdAt` / `templateId`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Mutation**: Anonymous client attempts `setDoc(doc(db, 'products', 'hr-suite'), ...)` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Subscriber**: Visitor submits `{ email: 'a@b.com', source: 'free_template', preferredLang: 'ar', createdAt: serverTimestamp(), isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejection).
3. **Forged Timestamp on Custom Request**: Visitor submits `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`incoming().createdAt == request.time`).
4. **Status Shortcutting on Custom Request**: Visitor submits `custom_requests` with `status: 'quoted'` instead of `'new'` -> `PERMISSION_DENIED`.
5. **PII Scraping (`subscribers` list)**: Authenticated non-admin visitor runs `getDocs(collection(db, 'subscribers'))` -> `PERMISSION_DENIED`.
6. **PII Get Leak (`custom_requests` get)**: Authenticated non-admin visitor requests `getDoc(doc(db, 'custom_requests', 'req-1'))` -> `PERMISSION_DENIED`.
7. **Unpublished Draft Leak (`articles` list)**: Unauthenticated or non-admin visitor queries `articles` without `where('published', '==', true)` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Client attempts `setDoc(doc(db, 'subscribers', 'invalid$id!with/junk'), ...)` -> `PERMISSION_DENIED` (`isValidId` regex failure).
9. **Resource Exhaustion (1MB String)**: Visitor submits a 50,000-char `needDescription` in `custom_requests` -> `PERMISSION_DENIED` (`.size() <= 2500`).
10. **Email Spoofing (Unverified Email)**: Signed-in user with `email_verified: false` attempts admin write -> `PERMISSION_DENIED`.
11. **Self-Admin Escalation**: Non-owner authenticated user attempts `setDoc(doc(db, 'admins', uid), { role: 'owner', ... })` -> `PERMISSION_DENIED`.
12. **Immutable `createdAt` Tampering**: Admin or user attempts to alter `createdAt` during an `update` -> `PERMISSION_DENIED`.
13. **Checklist Shadow Key / Type Poisoning**: Non-admin read or admin write injecting `{ items: { unknownKey: 'string' } }` into `checklists/Musannaf_Jordan_Payroll_v3` -> `PERMISSION_DENIED`.

