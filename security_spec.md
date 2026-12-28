# Security Specification: Shareable Apology Letters

## 1. Data Invariants
1. **No Blanket List Scraping**: Letters in `/letters/{letterId}` can be read individually via `get` by anyone holding the exact unguessable `letterId` link, matching the user requirement that anyone sent the link can open it without signing in. Bulk `list` queries are strictly restricted to signed-in owners reading only documents where `resource.data.ownerId == request.auth.uid`.
2. **Strict Schema & Size Bounds**: Every field matches `firebase-blueprint.json` types and maximum lengths on both `create` and `update`. Shadow/extra fields are rejected via `hasOnly`.
3. **Immutable Ownership & Creation Time**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt`, `updatedAt`, and `respondedAt` must strictly equal `request.time`.
4. **Path Variable Hardening**: Single-document `get`, `create`, `update`, and `delete` enforce `isValidId(letterId)` (`<= 128` chars matching `^[a-zA-Z0-9_\-]+$`).
5. **Identity Integrity**: When signed in, `create` requires `ownerId == request.auth.uid`. When unauthenticated, `create` requires `ownerId == 'public'`. Nobody can impersonate another user's UID.
6. **Terminal Forgiveness State**: Once a recipient responds with `responseChoice == 'forgiven'`, the response fields are locked against subsequent recipient overwrites.
7. **Zero PII Stored**: Letters contain only nicknames and heartfelt messages—no email addresses, phone numbers, or street addresses.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Shadow Field Injection on Create**: Valid letter payload plus `isAdmin: true` -> DENIED (`keys().hasOnly(...)`).
2. **UID Spoofing (Unauthenticated)**: Unauthenticated `create` with `ownerId: "victimUid123"` -> DENIED (`ownerId == 'public'` check).
3. **UID Spoofing (Authenticated)**: Signed-in user `alice` creates with `ownerId: "bob"` -> DENIED (`ownerId == request.auth.uid`).
4. **Invalid Document ID Poisoning**: Creating `/letters/bad id with spaces!!!` or 200-char ID -> DENIED (`isValidId`).
5. **Forged Timestamps**: `create` with client-supplied past/future `createdAt` -> DENIED (`createdAt == request.time`).
6. **Pre-Forgiven Letter on Create**: `create` with `responseChoice: "forgiven"` -> DENIED (`responseChoice == 'pending'`).
7. **Oversized Letter Body**: `letterBody` length > 1800 characters -> DENIED.
8. **Unbounded Promises Array**: `promises` list with 20 items -> DENIED (`size() <= 6`).
9. **Unauthorized Content Overwrite**: Recipient (unauthenticated) attempts to edit `letterBody` or `title` -> DENIED (`affectedKeys().hasOnly(['responseChoice', 'responseNote', 'respondedAt', 'updatedAt'])`).
10. **Overwrite After Forgiven**: Attempting to flip `responseChoice` from `'forgiven'` back to `'thinking'` -> DENIED (terminal state lock).
11. **Blanket Collection Scraping**: Unauthenticated `list` on `/letters` -> DENIED (`isSignedIn() && resource.data.ownerId == request.auth.uid`).
12. **Unauthorized Delete**: Non-owner or unauthenticated user tries to delete `/letters/{id}` -> DENIED.
