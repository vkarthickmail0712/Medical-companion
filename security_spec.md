# Manithaneeyam — Security Specification & Invariants

## 1. Data Invariants
1. **PII Isolation**: Patient medical profiles (`/users/{userId}`) containing phone, home address, allergies, and emergency contacts can ONLY be read or written by the profile owner (`userId == request.auth.uid`) or a verified admin.
2. **Public Companion Hygiene**: `/companions/{companionId}` contains only public professional attributes (`name`, `roleTitle`, `certifications`, `languages`, `hourlyRate`, `lat`, `lng`, `kycVerified`, `isPublic`). No private emails, phones, or addresses are stored here.
3. **Booking Ownership & Immutability**: Every booking MUST bind `patientUid == request.auth.uid` on creation. `patientUid` and `createdAt` are immutable across updates.
4. **Master Gate on Messages**: Chat messages at `/bookings/{bookingId}/messages/{messageId}` inherit authorization directly from the parent booking via `get()`. Only the booking's patient, assigned companion provider, or admin can read or post messages.
5. **Terminal State Locking**: Once a booking reaches `'completed'` or `'cancelled'`, operational fields cannot be mutated by non-admins. Only a one-time post-visit rating (`rating`, `reviewNote`, `paymentStatus`, `updatedAt`) is permitted on `'completed'` bookings.
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update must strictly equal `request.time`.
7. **Admin Anti-Spoofing**: Bootstrapped admin access requires both `request.auth.token.email == 'vkarthickmail0712@gmail.com'` AND `request.auth.token.email_verified == true`.
8. **SOS Safety Integrity**: SOS alerts can only be created with `status == 'active'` and `patientUid == request.auth.uid`. Non-admins may only read their own alerts or resolve their own active alert.

## 2. Adversarial Test Matrix ("Dirty Dozen" Payloads)
1. **Identity Spoofing (Booking Create)**: Create booking with `patientUid: "victim-uid"` → `PERMISSION_DENIED`.
2. **Email Spoofing (Admin Read)**: Read `/sosAlerts` with `email: "vkarthickmail0712@gmail.com"` and `email_verified: false` → `PERMISSION_DENIED`.
3. **Shadow Field Injection (User Profile)**: Write `/users/{uid}` with extra field `isAdmin: true` → `PERMISSION_DENIED` (`hasOnly`).
4. **PII Cross-Read**: User B calls `get /users/userA` → `PERMISSION_DENIED`.
5. **Blanket List Scrape (Bookings)**: Unscoped `list /bookings` as non-admin → `PERMISSION_DENIED`.
6. **ID Poisoning**: Create `/bookings/` with 500-char ID or invalid chars (`../bad`) → `PERMISSION_DENIED`.
7. **Value Poisoning (OTP)**: Create booking with `startOtp: "abc"` or `startOtp: "12345"` → `PERMISSION_DENIED`.
8. **Array Overflow**: Create booking with 20 items in `addons` or `milestones` → `PERMISSION_DENIED`.
9. **Terminal State Mutation**: Update `status` from `'completed'` back to `'in_progress'` as patient → `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Create booking with forged past `createdAt` != `request.time` → `PERMISSION_DENIED`.
11. **Orphan Chat Injection**: Post to `/bookings/otherBooking/messages/m1` as outsider → `PERMISSION_DENIED`.
12. **SOS Status Bypass**: Create SOS alert with `status: "resolved"` → `PERMISSION_DENIED`.

## 3. Red Team Audit Summary
- All 5 active collections (`users`, `companions`, `bookings`, `bookings/{bookingId}/messages`, `sosAlerts`) plus `admins` have explicit match blocks beneath the default-deny catch-all.
- Every `allow list` evaluates `resource.data` directly (zero blanket `isSignedIn()` list rules).
- Every `allow update` starts with the entity validator `isValid[Entity](incoming())` and uses `affectedKeys().hasOnly(...)` action branches.
- No `incoming()` / `request.resource` calls exist in any `allow read` or `allow delete` block.
- All string fields enforce `.size()` limits; all arrays enforce bounded size and first-element type checks when non-empty.
