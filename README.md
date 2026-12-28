# Zag24 frontend (MVP 1)
Run: `npm install && npm run dev`, then open http://localhost:3000 (Node 18.17+).

Routes: / (home), /login, /register, /onboarding (first-login questionnaire), /customer, /vendor, /admin.

## Configuration
- `API_URL`: backend address (default https://zag24-backend.onrender.com). The site calls it through `/api`.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (optional): must match the backend `GOOGLE_CLIENT_ID`. Add your site addresses to "Authorized JavaScript origins" in Google Cloud.
- Payments use Paystack and are configured on the backend.

## API contract (JSON, httpOnly cookie session, errors as {message})
- POST /auth/register {name,email,password,role: customer|vendor} -> user
- POST /auth/login {email,password} -> user; POST /auth/logout
- GET /me; PATCH /me {name,phone,location,hours}; PUT /me/preferences {diet,allergies,meals[],spice}
- GET /vendors -> approved kitchens only {id,name,location,hours,phone}
- GET|POST /meals; PUT|DELETE /meals/:id {name,description,price,image,available}
- POST /uploads (multipart "file") -> {url}
- GET|POST /orders {items:[{mealId}],address}; PATCH /orders/:id {status}
- GET|POST /subscriptions {type,start,end,address,items:[{date,slot: Breakfast|Lunch|Dinner,mealId}]}
- GET /payments; POST /payments {refType: orders|subscriptions,refId} -> {authorizationUrl}; GET /payments/verify/:reference
- GET /notifications
- GET /admin/users; PATCH /admin/users/:id {status}; GET /admin/audit-logs

Notify admins of new vendor applications and payment submissions.

Order status: pending_payment, confirmed, preparing, out_for_delivery, delivered.

## Backend must enforce
Role and ownership checks, server-side prices and totals (ignore client amounts), admin credentials from env (never in the frontend), password hashing, validation, parameterised SQL, upload checks, rate limiting, CSRF protection, CORS for the frontend origin, audit logs. Verifying a subscription payment creates one confirmed order per planned meal. Vendors see only their own paid orders.

## Onboarding contract
User objects include `onboarded` (boolean). Customers finish onboarding by PUT /me/preferences then PATCH /me {onboarded:true,campus,address}. Vendors PATCH /me {onboarded:true,phone,location,hours}. The backend must whitelist PATCH /me fields (never role or status).

## Google sign-in
Set NEXT_PUBLIC_GOOGLE_CLIENT_ID. The frontend sends the Google ID token to POST /auth/google {credential, role?} and expects the same user object as /auth/login. The backend must verify the token with Google, never trust the client. In demo mode the button signs in a sample Google user.

## Version 2 changes
- New look: obsidian, ivory, sapphire and champagne gold; Inter font; globe logo (components/ui.js Logo, app/icon.svg); dotted world map in public/world-dots.svg.
- Photos: any number per meal (images[]), any size. The browser compresses before upload (lib/api.js). Server: accept large uploads and re-compress.
- Discounts: vendor.discountTiers [{min,pct}] and vendor.singleDiscount, max 30. The server applies them on the total meals per vendor in an order or plan and returns items with price (discounted), listPrice and qty.
- Order items: {mealId, qty, time, date}. Orders and subscriptions accept recipient {name, phone, address}. Vendors also have leadHours and deliveryTimes (required, renewed weekly or monthly).
- Vendor contract: POST /vendor/contract {version, signedName}. Block vendor actions until signed.
- Admin can edit any vendor's meals, discounts and delivery times: POST /meals with vendorId (admin only), PATCH /admin/users/:id with those fields.
