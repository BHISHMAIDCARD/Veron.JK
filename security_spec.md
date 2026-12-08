# VÉRON Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants

1. **Identity Isolation (PII Protection)**:
   - `/users/{userId}` and `/orders/{orderId}` contain customer PII (`email`, `customerPhone`, `shippingAddress`). Read (`get`, `list`) and write access are strictly restricted to the authenticated owner (`request.auth.uid`). No blanket `isSignedIn()` reads exist anywhere.
2. **Master Gate Relational Integrity**:
   - No `/users/{userId}/cartItems/{cartItemId}` or `/users/{userId}/wishlist/{productId}` document can be created or updated unless the parent `/users/{userId}` profile document exists.
   - No `/orders/{orderId}` document can be created unless the owning `/users/{userId}` profile document exists.
3. **Verified Identity & Immutability**:
   - All writes mandate `request.auth != null && request.auth.token.email_verified == true`.
   - `uid`, `userId`, `productId`, `orderNumber`, and `createdAt` are strictly immutable after creation.
4. **Temporal Integrity**:
   - `createdAt == request.time` on every document creation.
   - `updatedAt == request.time` on every document creation and update.
5. **Terminal State Locking**:
   - An order is created exclusively with `status == 'processing'`.
   - The customer may only transition an order from `processing` to `cancelled` (updating only `['status', 'updatedAt']`).
   - Once an order reaches `cancelled` or `delivered`, no further client updates are permitted.
6. **Volumetric & Array Guarding**:
   - Every path ID must match `^[a-zA-Z0-9_\-]+$` and `<= 128` characters.
   - Every string field has an explicit `.size()` upper bound matching `firebase-blueprint.json`.
   - `Order.itemSummaries` is bounded to `1..20` entries, with index 0 validated as a bounded string (`1..200` chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)

1. **Unverified Email Write**: Creating `/users/user_a` with `auth.token.email_verified = false`.
2. **Identity Spoofing on Profile**: User `user_a` creating `/users/user_a` with `uid: "user_b"`.
3. **Shadow Field Injection on Profile**: Creating `/users/user_a` with extra ghost field `isAdmin: true`.
4. **PII Cross-User Read**: User `user_b` calling `get` on `/users/user_a`.
5. **Orphaned Cart Write**: Creating `/users/user_a/cartItems/item_1` before `/users/user_a` exists.
6. **ID Poisoning Attack**: Creating `/users/user_a/cartItems/a...1500chars` or invalid characters `../admin`.
7. **Cart Quantity / Price Tampering**: Creating a cart item with `quantity: 999` or `price: -50`.
8. **Cart Immutability Breach**: Updating a cart item to change `price` or `productId` instead of `['quantity', 'updatedAt']`.
9. **Client Timestamp Forgery**: Creating an order with `createdAt` set to a past client timestamp instead of `serverTimestamp()`.
10. **Order State Shortcutting**: Creating an order directly with `status: "delivered"`.
11. **Terminal State Violation**: Updating a `cancelled` order back to `processing`.
12. **Order Query Scraping**: User `user_b` calling `list` on `/orders` without scoping to `userId == 'user_b'`, or reading `user_a`'s order.
