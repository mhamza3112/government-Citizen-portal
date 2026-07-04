# PakhtunKhawa Citizen Portal

A production-quality Citizen Service Portal Web Application built for the government digital innovation center. The portal connects Khyber Pakhtunkhwa (KP) citizens directly with administrators for submitting complaints, tracking resolution progress via interactive visual timelines, and analyzing system service response metrics.

---

## 🎯 Tech Stack
- **Frontend**: Next.js (App Router, Tailwind CSS, Axios client)
- **Backend**: Node.js & Express.js
- **Database**: PostgreSQL (pg client pool)
- **Security**: JWT (Access + Refresh tokens), bcrypt password hashing, input validations (`express-validator`), CORS allowed

---

## 📂 Project Structure

```
c:\Users\Ibad Qadar\Desktop\PakhtunKhawa Citizen Portal\
├── backend/
│   ├── config/
│   │   ├── db.js               # PostgreSQL client setup
│   │   └── migrate.js          # Migration runner & database seeder
│   ├── controllers/
│   │   ├── authController.js    # Register, login, profile, and refresh token handlers
│   │   ├── requestController.js # Create and read service requests
│   │   └── adminController.js   # Analytics stats compiling, update request status
│   ├── middleware/
│   │   ├── auth.js             # RBAC controls and JWT token extraction
│   │   ├── validation.js       # express-validator rules
│   │   └── errorHandler.js     # Global unified JSON error structure
│   ├── models/
│   │   └── schema.sql          # DB tables definition script
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── requestRoutes.js
│   │   └── adminRoutes.js
│   ├── .env                    # Credentials and configs
│   ├── package.json
│   └── server.js               # Entry point (port 5000)
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.js       # Root layout & context wrappers
    │   │   ├── page.js         # Portals landing page (KP Govt primary theme)
    │   │   ├── auth/           # Login and Registration pages
    │   │   ├── dashboard/      # Citizen Request listing and stats cards
    │   │   ├── admin/          # Admin Requests Manager and User directory
    │   │   ├── requests/       # Submit request form and Details tracker
    │   │   └── globals.css     # Global styles & tailwind configurations
    │   ├── context/
    │   │   └── AuthContext.js  # Global session management hook (useAuth)
    │   └── utils/
    │       └── api.js          # Axios client with interceptors for token auto-rotation
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Running Locally

Follow these steps to initialize and start the frontend and backend servers.

### Prerequisites
- Node.js (v18+)
- PostgreSQL service running on your machine.

---

### Step 1: Install Dependencies
From the root directory, run the following command to install dependencies for both the frontend and backend projects:
```bash
npm run install:all
```
*(This will run `npm install` inside the `backend` and `frontend` folders automatically).*

---

### Step 2: Database Configuration & Migration
1. Ensure a database is created in your PostgreSQL instance. You can create one named `kp_citizen_portal`:
   ```sql
   CREATE DATABASE kp_citizen_portal;
   ```
2. Navigate to the `backend/` folder and inspect/update the `.env` database connection string:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/kp_citizen_portal
   ```
3. Run migrations from the root folder:
   ```bash
   npm run migrate
   ```
   *Note: This will execute the database schema creation queries and seed a default admin account automatically.*

---

### Step 3: Run the Application (Concurrently)
You can start both the backend API server (port 5000) and the Next.js web application (port 3000) with a single command from the root directory:
```bash
npm run dev
```

Alternatively, if you prefer to run them in separate terminals, you can use:
- **Backend Only**: `npm run dev:backend`
- **Frontend Only**: `npm run dev:frontend`

---

## 🔑 Default Credentials for Testing

You can register any new user inside the portal as a **Citizen** or an **Administrator** using the signup dropdown page, or use the pre-seeded admin user details:

### Default Administrator
- **Email**: `admin@kp.gov.pk`
- **Password**: `adminpassword`

### Default Citizen (Recommended to Register via UI)
- Open `http://localhost:3000/auth/register`
- Enter details and submit.
- The registration script logs you in automatically and redirects you to the citizen dashboard.
