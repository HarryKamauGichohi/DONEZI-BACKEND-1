## Donezi Backend (Phase 1 & 2 & 3)

This project is the **backend foundation** for the Donezi marketplace.
It is written in **Node.js + Express**, uses **PostgreSQL** as the database, and **Prisma** as the ORM (database access layer).

The goal of **Phase 1** is to:
- **Create real Tasker and Admin tables** in PostgreSQL.
- **Allow Taskers to sign up and log in**.
- **Use JWT tokens** to authenticate Taskers.
- **Expose a `/taskers/me` endpoint** so the frontend can see who is logged in and whether they are allowed to bid.
- **Allow Admins to log in**, view Taskers, and **approve / reject / suspend** them.
- **Allow Taskers to upload profile photo, ID photo, and selfie**, storing file paths safely.

This README is written for **non-technical readers** and founders who are learning by reading code.

---

## Tech Stack

- **Node.js + Express** – Handles HTTP requests and responses.
- **PostgreSQL** – Real relational database that stores Taskers, Admins, etc.
- **Prisma** – Type-safe ORM for talking to PostgreSQL.
- **JWT (jsonwebtoken)** – For login tokens.
- **bcryptjs** – For secure password hashing (so passwords are never stored in plain text).
- **multer** – For file uploads (profile photo, ID photo, selfie) – wired in later in Phase 1.
- **dotenv** – Loads secret configuration values from a `.env` file.

---

## Folder Structure (High-Level)

At the root of this backend project you will see:

- **`package.json`**  
  Describes the project, its dependencies, and npm scripts (like `npm run dev`).

- **`prisma/`**  
  Contains the **Prisma schema**, which defines how your database tables look.
  - `schema.prisma` – defines the `Tasker` and `Admin` models and the `TaskerStatus` enum.

- **`src/`**  
  Contains all of the backend application code:
  - **`app.js`** – Builds and configures the Express app:
    - Loads environment variables.
    - Sets up JSON parsing.
    - Serves static files from `/uploads`.
    - Registers route groups (`/auth`, `/taskers`, `/admin`).
  - **`server.js`** – Starts the HTTP server on a port (defaults to `4000`).
  - **`controllers/`** – Files that translate HTTP requests into calls to services, and send back JSON responses.
    - `taskerAuthController.js` – Handles Tasker **signup** and **login**.
    - `taskerController.js` – Handles authenticated Tasker actions:
      - `GET /taskers/me`
      - `PATCH /taskers/me/media` (upload profile photo, ID photo, and selfie).
    - `adminAuthController.js` – Handles Admin **login**.
    - `adminController.js` – Handles Admin-only actions:
      - list all taskers
      - change a tasker’s status (approve / reject / suspend / pending).
  - **`routes/`** – Defines which URLs exist and which controller functions they call.
    - `authRoutes.js` – Routes under `/auth`:
      - `POST /auth/tasker/signup`
      - `POST /auth/tasker/login`
      - `POST /auth/admin/login`
    - `taskerRoutes.js` – Routes under `/taskers`:
      - `GET /taskers/me`
      - `PATCH /taskers/me/media`
    - `adminRoutes.js` – Admin-only routes under `/admin`:
      - `GET /admin/taskers`
      - `PATCH /admin/taskers/:id/status`
  - **`services/`** – Business logic that talks to the database.
    - `taskerAuthService.js` – Contains the real logic for:
      - Creating a Tasker (signup).
      - Logging a Tasker in (password check + token creation).
      - Fetching a Tasker by ID.
      - Updating Tasker media file paths (profile photo, ID photo, selfie).
    - `adminAuthService.js` – Contains the logic for:
      - Logging an Admin in.
      - Listing all Taskers for review.
      - Updating a Tasker’s status.
  - **`middleware/`** – Reusable functions that run before controllers.
    - `authMiddleware.js` – Checks JWT tokens and attaches `req.user` to the request:
      - `authenticateTasker` – protects Tasker-only routes.
      - `authenticateAdmin` – protects Admin-only routes.
  - **`utils/`** – Small helper utilities.
    - `prisma.js` – Creates a single Prisma client connected to PostgreSQL.
    - `jwt.js` – Simple wrapper around `jsonwebtoken` for generating and verifying tokens.
    - `upload.js` – Configures Multer for handling Tasker file uploads.

---

## Environment Variables

The backend expects a **`.env`** file in the `backend` folder.

> Important: `.env` should **not** be committed to git, because it usually contains passwords and secrets.

You can create it manually, using this template as a guide:

```dotenv
PORT=4000

# Replace with your real PostgreSQL connection string
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE_NAME"

# Replace with a long, random secret string
JWT_SECRET="change-this-to-a-strong-secret"
```

### What each variable does

- **`PORT`**  
  The port number the HTTP server listens on (e.g. `4000` → `http://localhost:4000`).

- **`DATABASE_URL`**  
  A special URL that tells Prisma and the `pg` library how to connect to PostgreSQL.  
  Example for a local Postgres:

  ```dotenv
  DATABASE_URL="postgresql://postgres:myPassword@localhost:5432/donezi_db"
  ```

- **`JWT_SECRET`**  
  Secret key used to sign and verify JWT tokens.
  - In production, this should be long and random.
  - If you change this, **all existing tokens become invalid**, which can be useful if you need to log out everyone.

---

## How to Run the Backend Locally

These steps assume you already have **Node.js** and **PostgreSQL** installed.

1. **Open a terminal in the `backend` folder**

   ```bash
   cd "C:\Users\user\Desktop\PROJECTS\DONEZI BACKEND\backend"
   ```

2. **Install dependencies (already done once, but safe to repeat)**  

   ```bash
   npm install
   ```

3. **Create your `.env` file**  

   - Create a new file called `.env` in the `backend` folder.
   - Copy the example from the “Environment Variables” section above.
   - Make sure `DATABASE_URL` points to a real PostgreSQL database.

4. **Run the initial Prisma migration**

   This creates the real `Tasker` and `Admin` tables in your database.

   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

6. **Verify the server is running**

   Open this URL in a browser or API client (like Postman or Insomnia):

   - `GET http://localhost:4000/health`

   You should see a small JSON response saying the backend is running.

---

## Core Database Models (Prisma)

Defined in `prisma/schema.prisma`:

- **`Tasker`**  
  Represents a person who wants to perform tasks on Donezi.

  Key fields:
  - `id` – unique numeric ID.
  - `fullName`
  - `email` (unique)
  - `phoneNumber`
  - `passwordHash` – **hashed** password, not readable.
  - `profilePhotoUrl`, `idPhotoUrl`, `selfieUrl` – file paths for uploads (added later in Phase 1).
  - `valueSummary` – short professional summary.
  - `transportMethod`, `serviceCategories`, `areasCovered` – for future marketplace logic.
  - `status` – one of `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`.
  - `createdAt`

- **`Admin`**  
  Represents an internal admin user.

  Key fields:
  - `id`
  - `email` (unique)
  - `passwordHash`
  - `createdAt`

- **`TaskerStatus` enum**  
  Controls allowed values for the `status` field on `Tasker`.

---

## Tasker Authentication (Phase 1)

### 1. Signup – `POST /auth/tasker/signup`

**What it does**

- Creates a new Tasker account.
- Hashes the password using **bcrypt**.
- Sets `status` to `PENDING` by default.
- Returns a **JWT token** and the new Tasker profile.

**Request body (JSON)**

```json
{
  "fullName": "Jane Doe",
  "email": "jane@example.com",
  "phoneNumber": "+123456789",
  "password": "secret123",
  "confirmPassword": "secret123",
  "valueSummary": "Professional cleaner with 5 years of experience"
}
```

**Response (success, HTTP 201)** – example shape:

```json
{
  "message": "Tasker signup successful.",
  "token": "<JWT_TOKEN_HERE>",
  "tasker": {
    "id": 1,
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phoneNumber": "+123456789",
    "valueSummary": "Professional cleaner with 5 years of experience",
    "status": "PENDING",
    "canBid": false,
    "createdAt": "2025-12-15T21:00:00.000Z"
  }
}
```

> **Frontend rule**: Check the `status` and `canBid` values.  
> If `canBid` is `false` or `status` is not `"APPROVED"`, **do not allow bidding**.

### 2. Login – `POST /auth/tasker/login`

**What it does**

- Verifies the email and password.
- If correct, returns a **new JWT token** and the Tasker profile.

**Request body (JSON)**

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Response (success, HTTP 200)** – same shape as signup response.

Error cases:
- Wrong email or password → HTTP `401` with `code: "INVALID_CREDENTIALS"`.

### 3. Using the JWT token

After signup or login, the frontend should store the `token` (e.g. in memory or secure storage).

For all **protected** endpoints, send this header:

```http
Authorization: Bearer <JWT_TOKEN_HERE>
```

The backend then:
- Extracts and verifies the token.
- Reads the `taskerId` and `role` from inside the token.
- Attaches this information to `req.user` for downstream handlers.

This logic lives in:
- `src/utils/jwt.js` – token creation and verification.
- `src/middleware/authMiddleware.js` – `authenticateTasker` middleware.

### 4. Current Tasker endpoint – `GET /taskers/me`

**What it does**

- Requires a valid Tasker JWT (via `authenticateTasker` middleware).
- Looks up the current Tasker in the database.
- Returns the profile, including `status` and `canBid`.

**How to call it**

```http
GET /taskers/me
Authorization: Bearer <JWT_TOKEN_HERE>
```

**Response (success, HTTP 200)** – example:

```json
{
  "message": "Current tasker profile fetched successfully.",
  "tasker": {
    "id": 1,
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phoneNumber": "+123456789",
    "valueSummary": "Professional cleaner with 5 years of experience",
    "status": "PENDING",
    "canBid": false,
    "profilePhotoUrl": null,
    "idPhotoUrl": null,
    "selfieUrl": null,
    "createdAt": "2025-12-15T21:00:00.000Z"
  }
}
```

Again, **frontend must block bidding** while `canBid` is `false`.

---

## Admin Authentication & Tasker Approval

### 1. Admin login – `POST /auth/admin/login`

**What it does**

- Verifies the Admin’s email and password.
- Returns a **JWT token** with `role: "ADMIN"` and the Admin’s info.

**Request body (JSON)**

```json
{
  "email": "admin@example.com",
  "password": "supersecret"
}
```

**Response (success, HTTP 200)** – example:

```json
{
  "message": "Admin login successful.",
  "token": "<ADMIN_JWT_TOKEN>",
  "admin": {
    "id": 1,
    "email": "admin@example.com",
    "createdAt": "2025-12-15T21:00:00.000Z"
  }
}
```

Use this `token` for admin-only endpoints with:

```http
Authorization: Bearer <ADMIN_JWT_TOKEN>
```

### 2. View Taskers – `GET /admin/taskers`

**What it does**

- Requires an Admin JWT (`authenticateAdmin` middleware).
- Returns a list of all taskers, including `status` and `canBid`.

**Response (success, HTTP 200)** – example shape:

```json
{
  "message": "Taskers fetched successfully.",
  "taskers": [
    {
      "id": 1,
      "fullName": "Jane Doe",
      "email": "jane@example.com",
      "phoneNumber": "+123456789",
      "valueSummary": "Professional cleaner with 5 years of experience",
      "status": "PENDING",
      "canBid": false,
      "profilePhotoUrl": null,
      "idPhotoUrl": null,
      "selfieUrl": null,
      "createdAt": "2025-12-15T21:00:00.000Z"
    }
  ]
}
```

### 3. Approve / Reject / Suspend Taskers – `PATCH /admin/taskers/:id/status`

**What it does**

- Requires an Admin JWT.
- Allows changing a Tasker’s `status` to one of:
  - `PENDING`
  - `APPROVED`
  - `REJECTED`
  - `SUSPENDED`

**Request**

```http
PATCH /admin/taskers/1/status
Authorization: Bearer <ADMIN_JWT_TOKEN>
Content-Type: application/json
```

Body:

```json
{
  "status": "APPROVED"
}
```

**Response (success, HTTP 200)** – example:

```json
{
  "message": "Tasker status updated successfully.",
  "tasker": {
    "id": 1,
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phoneNumber": "+123456789",
    "valueSummary": "Professional cleaner with 5 years of experience",
    "status": "APPROVED",
    "canBid": true,
    "profilePhotoUrl": null,
    "idPhotoUrl": null,
    "selfieUrl": null,
    "createdAt": "2025-12-15T21:00:00.000Z"
  }
}
```

> **Frontend rule**: Use `status` and `canBid` to control which UI actions Admins see and which actions Taskers can take.

If an invalid status is supplied, the backend returns HTTP `400` with `code: "INVALID_STATUS"`.

---

## Tasker File Uploads (Profile Photo, ID, Selfie)

### Storage strategy

- Files are stored on disk under an `uploads/` folder inside `src`.
- The backend exposes this folder as static files under the `/uploads` URL path.
- The **database stores only the relative file paths**, not the binary image data.

Example:
- On disk: `.../uploads/1734300000000-123456789-profilePhoto.jpg`
- In the database: `uploads/1734300000000-123456789-profilePhoto.jpg`
- Accessible from frontend: `http://localhost:4000/uploads/1734300000000-123456789-profilePhoto.jpg`

### Endpoint – `PATCH /taskers/me/media`

**What it does**

- Requires a valid Tasker JWT.
- Accepts up to three uploaded files:
  - `profilePhoto`
  - `idPhoto`
  - `selfie`
- Updates the Tasker record with the stored file paths.

**Request**

```http
PATCH /taskers/me/media
Authorization: Bearer <TASKER_JWT_TOKEN>
Content-Type: multipart/form-data
```

Form-data fields (all optional, you can send 1–3 files):
- `profilePhoto`: file
- `idPhoto`: file
- `selfie`: file

**Response (success, HTTP 200)** – example:

```json
{
  "message": "Tasker media updated successfully.",
  "tasker": {
    "id": 1,
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phoneNumber": "+123456789",
    "valueSummary": "Professional cleaner with 5 years of experience",
    "status": "APPROVED",
    "canBid": true,
    "profilePhotoUrl": "uploads/1734300000000-123-profilePhoto.jpg",
    "idPhotoUrl": "uploads/1734300001000-456-idPhoto.jpg",
    "selfieUrl": "uploads/1734300002000-789-selfie.jpg",
    "createdAt": "2025-12-15T21:00:00.000Z"
  }
}
```

This logic lives in:
- `src/utils/upload.js` – Multer configuration (where files are stored and how they’re named).
- `src/controllers/taskerController.js` – `uploadTaskerMedia` controller.
- `src/services/taskerAuthService.js` – `updateTaskerMedia` service function.

---

## Where to Look in the Code (If You’re Learning)

- **`src/routes`** – Start here to see which URL connects to which controller.
- **`src/controllers`** – See how HTTP data is turned into function calls and JSON responses.
- **`src/services`** – See the actual “business logic” for auth, admin actions, and file uploads.
- **`src/utils/prisma.js`** – Shows how Prisma connects to PostgreSQL.
- **`src/utils/jwt.js`** – Shows how tokens are created and verified.
- **`src/utils/upload.js`** – Shows how file uploads are received and stored.
- **`prisma/schema.prisma`** – Shows the shape of the database.

Every file and major block contains comments written for learners, so you can read through the code step by step.

---

## Phase 1 & 2 Status

Phase 1 and 2 requirements implemented in this backend:
- Tasker signup, login, password hashing, JWT auth, and `/taskers/me`.
- Admin login and protected admin routes for viewing and approving/rejecting/suspending Taskers.
- Multer-based file upload handling for Tasker `profilePhotoUrl`, `idPhotoUrl`, and `selfieUrl`, storing only file paths.
- Client task posting (`POST /tasks`), task feed (`GET /tasks` with filters), bidding (`POST /tasks/:taskId/bids`), and task assignment (`POST /tasks/:taskId/assign`).

The backend runs, the Prisma schema is valid, auth flows work, and the core marketplace logic is available for the frontend to integrate.

---

## Phase 4: Frontend Integration Complete

Phase 4 connects the **DONEZI FRONTEND** (Next.js) to this backend via HTTP APIs.

### New Endpoint Added

**`PATCH /tasks/:taskId/status`** - Update task status after payment or completion.

Request body:
```json
{
  "status": "IN_PROGRESS"  // or "COMPLETED"
}
```

Valid status transitions:
- `ASSIGNED` → `IN_PROGRESS` (after payment)
- `IN_PROGRESS` → `COMPLETED` (task done)

Response:
```json
{
  "message": "Task status updated successfully.",
  "task": { ... }
}
```

### Frontend Integration Summary

The DONEZI FRONTEND now:
- Fetches all tasks from `GET /tasks`
- Creates tasks via `POST /tasks`
- Handles tasker signup/login via `/auth/tasker/*`
- Handles admin login via `/auth/admin/login`
- Fetches pending taskers via `GET /admin/taskers/pending`
- Approves/rejects taskers via `POST /admin/taskers/:id/approve` or `/reject`
- Places bids via `POST /tasks/:taskId/bids` (with tasker JWT)
- Assigns tasks via `POST /tasks/:taskId/assign`
- Updates task status via `PATCH /tasks/:taskId/status`

### Payment Placeholder

The frontend includes a payment modal that simulates M-Pesa STK Push. In production:
1. Frontend sends phone number + amount to `POST /payments/mpesa/stkpush`
2. Backend initiates M-Pesa STK Push
3. User enters PIN on phone
4. Backend receives callback and updates task status

### Running Both Projects

1. **Start Backend:**
   ```bash
   cd "DONEZI BACKEND/backend"
   npm run dev
   # Runs on http://localhost:4000
   ```

2. **Start Frontend:**
   ```bash
   cd "DONEZI FRONTEND"
   npm run dev
   # Runs on http://localhost:3000
   ```

3. **Test End-to-End:**
   - Post a task as client
   - Sign up as tasker
   - Admin approves tasker
   - Tasker places bid
   - Client assigns task
   - Client proceeds to payment
   - Client marks task complete
   - Client leaves review

---

## Phase 3: Trust, Approval, and Frontend Integration

Phase 3 adds three big things:
- **Stronger trust controls** (tasker approval rules enforced in the backend).
- **Richer admin tools** (pending queue, approve/reject with notes).
- **A simple React frontend** that talks to the real backend.

### New Tasker approval fields (Prisma)

In `prisma/schema.prisma`, the `Tasker` model now includes:
- `isApproved Boolean @default(false)` – all new taskers start as not approved.
- `approvedAt DateTime?` – when an admin approved the tasker (null if never).
- `rejectedReason String?` – optional reason that explains why the tasker was rejected.
- `internalNotes String?` – optional free text only admins can see.

These fields are updated by the new admin approval/rejection endpoints.

> **Migration:** After updating `schema.prisma`, run:
>
> ```bash
> npx prisma migrate dev --name phase3_tasker_approval
> ```
>
> Make sure your PostgreSQL database is running and `DATABASE_URL` is correct.

### Updated approval rules (backend enforcement)

Across the codebase, “approved” now means:
- `tasker.status === "APPROVED"` **and**
- `tasker.isApproved === true`.

The `canBid` flag returned to the frontend is based on both of these.

- Unapproved taskers can:
  - sign up and log in,
  - view `/tasks` (the task feed),
  - see their profile via `/taskers/me`.
- Unapproved taskers **cannot**:
  - place bids (`POST /tasks/:taskId/bids`),
  - be assigned to tasks (`POST /tasks/:taskId/assign` will reject bids from unapproved taskers).

The backend checks this even if the frontend UI is bypassed, which means the rules are **enforced server-side**.

### New Admin endpoints (review and approval)

Added (all require `Authorization: Bearer <ADMIN_JWT_TOKEN>`):

- `GET /admin/taskers/pending`  
  Returns only taskers whose accounts are still under review:
  - `isApproved === false`
  - `status === "PENDING"`

- `GET /admin/taskers/:id`  
  Returns full details for a single tasker, including:
  - phone number,
  - `profilePhotoUrl`, `idPhotoUrl`, `selfieUrl`,
  - `status`, `isApproved`, `approvedAt`, `rejectedReason`, `internalNotes`.

- `POST /admin/taskers/:id/approve`  
  Approves a tasker (sets `isApproved=true`, `status="APPROVED"`, `approvedAt` to now).  
  Optional body:

  ```json
  {
    "internalNotes": "Verified ID and selfie"
  }
  ```

- `POST /admin/taskers/:id/reject`  
  Rejects a tasker (sets `isApproved=false`, `status="REJECTED"`, clears `approvedAt`).  
  Body:

  ```json
  {
    "rejectedReason": "ID document unclear",
    "internalNotes": "Ask for clearer photo next time"
  }
  ```

The older `PATCH /admin/taskers/:id/status` endpoint still works, but the new approve/reject endpoints are **preferred** for Phase 3.

### Security: blocking unapproved taskers

Backend checks now include:
- `POST /tasks/:taskId/bids` – `TaskController` loads the current tasker and rejects the request with `code: "TASKER_NOT_APPROVED"` if they are not fully approved.
- `POST /tasks/:taskId/assign` – `TaskService` rejects assignment with `code: "TASKER_NOT_APPROVED"` if the selected bid’s tasker is not approved.

This guarantees:
- Unapproved taskers can never successfully place bids.
- Unapproved taskers can never be assigned to tasks, even if a client tries to pick them.

---

## Frontend (Phase 3 React MVP)

A very small React app lives in `frontend/` inside the backend folder. It is designed to be as simple as possible while still talking to the real backend.

### Frontend tech

- **React** (no routing library, simple state + `fetch`).
- **Vite** for local development.
- Plain CSS via inline styles for simplicity (no Tailwind or CSS frameworks).

### Frontend folder structure

- `frontend/package.json` – scripts and dependencies for the React app.
- `frontend/vite.config.mts` – small Vite config for React.
- `frontend/index.html` – base HTML file with a `<div id="root">`.
- `frontend/src/main.jsx` – React entry point that renders `<App />`.
- `frontend/src/App.jsx` – top-level component with a simple nav:
  - Client:
    - “Post Task” page.
    - “View Bids” page.
  - Tasker:
    - Signup page.
    - Login page.
    - Dashboard page.
- `frontend/src/components/PostTaskPage.jsx` – client task posting (calls `POST /tasks`).
- `frontend/src/components/ViewBidsPage.jsx` – client view bids + assign (calls `GET /tasks/:id/bids` and `POST /tasks/:id/assign`).
- `frontend/src/components/TaskerSignupPage.jsx` – tasker signup + ID/selfie upload (calls `POST /auth/tasker/signup` then `PATCH /taskers/me/media`).
- `frontend/src/components/TaskerLoginPage.jsx` – tasker login (calls `POST /auth/tasker/login`, saves JWT in `localStorage`).
- `frontend/src/components/TaskerDashboardPage.jsx` – tasker dashboard:
  - loads `/taskers/me`,
  - shows “account pending review” banner when not approved,
  - loads `/tasks` with filters,
  - hits `POST /tasks/:taskId/bids` when user clicks “Apply” (only if approved).

### How to run the frontend

From the `backend/frontend` folder:

```bash
cd "C:\Users\user\Desktop\PROJECTS\DONEZI BACKEND\backend\frontend"
npm install      # already done once, but safe to repeat
npm run dev      # starts Vite on http://localhost:5173
```

Make sure the backend is also running:

```bash
cd "C:\Users\user\Desktop\PROJECTS\DONEZI BACKEND\backend"
npm run dev      # backend on http://localhost:4000
```

Then open `http://localhost:5173` in your browser.

---

## Testing the Full Approval Flow (End to End)

1. **Post a task as a client** (frontend “Post Task” page):
   - Fill in category, origin location, (optional) destination, urgency, and description.
   - On submit, this calls `POST /tasks` and shows the new Task ID.

2. **Sign up as a tasker** (frontend “Tasker Signup” page):
   - Fill in name, email, phone, password, confirm password, value summary.
   - Optionally upload National ID photo + selfie.
   - The frontend:
     - Calls `POST /auth/tasker/signup`.
     - Saves the JWT token.
     - Calls `PATCH /taskers/me/media` with the selected files.
   - Result: tasker is created with `status="PENDING"` and `isApproved=false`.

3. **See “pending review” status** (frontend “Tasker Dashboard” page):
   - Dashboard calls `GET /taskers/me` using the stored JWT.
   - You should see a yellow banner: “Account pending review”.
   - Task feed can be loaded, but the “Apply” button is disabled and shows “Account under review”.

4. **Approve taskers as admin** (use Postman/Insomnia or a simple admin UI later):
   - Log in as admin via `POST /auth/admin/login`.
   - Call `GET /admin/taskers/pending` to see who is waiting.
   - Call `POST /admin/taskers/:id/approve` with optional `internalNotes`.
   - This sets `status="APPROVED"`, `isApproved=true`, and `approvedAt`.

5. **Block unapproved taskers from bidding (backend-level)**:
   - Before approval, try to place a bid via frontend dashboard:
     - The frontend will block you with a message.
     - If you try to bypass the UI and hit `POST /tasks/:taskId/bids` directly, the backend returns HTTP `403` with `code: "TASKER_NOT_APPROVED"`.

6. **Allow approved taskers to bid**:
   - After approval, open the tasker dashboard again:
     - The banner turns green (“Approved”). `canBid` is now `true`.
   - Load open tasks and click “Apply” on a task:
     - Frontend calls `POST /tasks/:taskId/bids` with a price.
     - Backend creates a `Bid` if rules are satisfied.

7. **Client sees real tasks and bids**:
   - On “View Bids” page, enter the Task ID you posted earlier.
   - You should see the real bid with:
     - Tasker name, profile photo, value summary, rating placeholder, and bid price.
   - Click “Select Bid”:
     - Frontend calls `POST /tasks/:taskId/assign`.
     - Backend sets `Task.status` to `ASSIGNED` (only if the tasker is approved).

At this point you have a working, end-to-end MVP:
- Real database and backend (no mock data).
- Taskers sign up, are reviewed by admins, and only then can bid.
- Clients can post tasks, see bids, and select taskers, all through the React frontend. 

---

## Phase 3 (NEW): Admin Dashboard Features

### NEW ADMIN CAPABILITIES

Three new features have been added to the admin dashboard:

#### 1. View All Clients and Their Tasks
- **Endpoint**: `GET /admin/clients` (requires admin auth)
- **Response**: List of all clients with their posted tasks, contact info, and task status
- **Frontend**: New "Clients" tab in admin dashboard showing:
  - Client username and phone number
  - List of tasks posted by each client with status badges
  - Quick access to chat with each client

#### 2. Promote a Tasker to Admin
- **Endpoint**: `POST /admin/taskers/:id/promote` (requires admin auth)
- **Action**: Converts an approved tasker into an admin user
- **How it works**: 
  - Creates a new `Admin` record with the tasker's email
  - Generates a temporary password (can be customized to send via email)
- **Frontend**: "Promote" button appears on the All Taskers tab for approved taskers
- **Note**: The generated password should be emailed to the tasker separately

#### 3. Chat with Clients and Taskers
- **Endpoints**:
  - `POST /chat` – Admin posts a message to a client or tasker
  - `GET /chat?userAType=ADMIN&userAId=1&userBType=CLIENT&userBId=2` – Fetch conversation history
- **Message Storage**: Messages are stored in the new `Message` table in the database
- **Frontend**: Chat modal in admin dashboard for real-time messaging with clients

### NEW DATABASE SCHEMA

A new `Message` model was added:

```prisma
model Message {
  id           Int      @id @default(autoincrement())
  senderType   String   // 'ADMIN' | 'CLIENT' | 'TASKER'
  senderId     Int      // id of the sender
  receiverType String   // 'ADMIN' | 'CLIENT' | 'TASKER'
  receiverId   Int      // id of the receiver
  content      String
  createdAt    DateTime @default(now())

  @@index([senderType, senderId])
  @@index([receiverType, receiverId])
}
```

### NEW API ENDPOINTS

#### List all clients with tasks
```
GET /admin/clients
Headers: Authorization: Bearer <admin_token>
Response:
{
  "message": "Clients fetched successfully.",
  "clients": [
    {
      "id": 1,
      "username": "john_client",
      "phoneNumber": "555-1234",
      "createdAt": "2025-12-30T...",
      "tasks": [
        {
          "id": 1,
          "category": "Cleaning",
          "originLocation": "Downtown",
          "destination": "Uptown",
          "urgency": "HIGH",
          "description": "Clean apartment",
          "status": "OPEN",
          "createdAt": "2025-12-30T...",
          "bids": [...],
          "assignedTasker": null,
          "review": null
        }
      ]
    }
  ]
}
```

#### Promote tasker to admin
```
POST /admin/taskers/:id/promote
Headers: Authorization: Bearer <admin_token>
Response:
{
  "message": "Tasker promoted to admin successfully.",
  "admin": {
    "id": 5,
    "email": "tasker@example.com",
    "createdAt": "2025-12-30T..."
  }
}
```

#### Post a chat message
```
POST /chat
Headers: Authorization: Bearer <admin_token>
Body:
{
  "senderType": "ADMIN",
  "senderId": 1,
  "receiverType": "CLIENT",
  "receiverId": 2,
  "content": "Hello! I have a question about your task..."
}
Response:
{
  "message": "Message created.",
  "messageObj": {
    "id": 42,
    "senderType": "ADMIN",
    "senderId": 1,
    "receiverType": "CLIENT",
    "receiverId": 2,
    "content": "Hello! I have a question about your task...",
    "createdAt": "2025-12-30T..."
  }
}
```

#### Fetch conversation history
```
GET /chat?userAType=ADMIN&userAId=1&userBType=CLIENT&userBId=2&limit=50
Headers: Authorization: Bearer <admin_token>
Response:
{
  "message": "Conversation fetched.",
  "messages": [
    {
      "id": 42,
      "senderType": "ADMIN",
      "senderId": 1,
      "receiverType": "CLIENT",
      "receiverId": 2,
      "content": "Hello! I have a question about your task...",
      "createdAt": "2025-12-30T..."
    },
    ...
  ]
}
```

### FRONTEND UPDATES

The admin dashboard now has:

1. **Three tabs**: Pending Approvals, All Taskers, **Clients** (new)
2. **Clients tab** shows:
   - All registered clients with contact info
   - Their posted tasks with status badges
   - "Chat" button to open a chat modal with each client

3. **All Taskers tab**:
   - Added **"Promote"** button for approved taskers (alongside Suspend/Reactivate)

4. **Chat Modal**:
   - Shows message history with a client or tasker
   - Real-time message sending
   - Auto-scrolls to latest messages
   - Send button and Enter key to submit

### HOW TO USE

1. **Log in as admin** at `/admin/login`
2. **Go to Clients tab** to see all clients who have posted tasks
3. **Click Chat** to open a conversation with a client
4. **Type your message** and press Enter or click Send
5. **Promote a tasker**:
   - Go to "All Taskers" tab
   - Find an approved tasker
   - Click "Promote" button
   - Confirm the action
   - A new admin account is created with their email

### IMPLEMENTATION NOTES

- **Admin ID**: Currently hardcoded as `1` in the frontend chat functions. This should be updated to use the actual admin ID from the context/auth state.
- **Passwords**: When promoting a tasker, a random password is generated. Consider implementing email notifications to send this password securely.
- **Real-time**: Current implementation uses polling (fetch on button click). For real-time chat, consider adding WebSocket support later.

```