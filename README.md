# HealthCare+ — Full-Stack Healthcare Management System

A modern, responsive, full-stack Healthcare Management System built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB/Mongoose**.

> **Demonstration Notice:** This application is a portfolio and academic software demonstration. All seeded doctors, hospitals, patients, medical records, and prescriptions are fictional demonstration data.

## Features

- **Public Portal & Landing Page**: Hero section, 12 medical departments, featured doctors, how it works, sample testimonials, FAQ accordion, contact form, Privacy Policy, and Terms of Service.
- **Role-Based Authentication & Security**: JWT authentication, `bcrypt` password hashing, public registration restricted to Patients, password visibility toggle, forgot/reset password flow, Helmet headers, CORS, and rate limiting.
- **Patient Dashboard**: Appointment booking/cancellation, medical records upload & PDF export, prescription history & PDF download, favorite doctors, health profile, notifications, and analytics chart.
- **Doctor Dashboard**: Appointment request approval/rejection, consultation notes, authorized patient medical profiles, prescription creation, availability toggle, and analytics.
- **Administrator Dashboard**: System-wide analytics charts, user activation/deactivation, doctor verification & staff provisioning, hospital management, activity logs, and feedback review.
- **Interactive Hospital Locator**: Leaflet.js + OpenStreetMap with browser geolocation (with explicit permission), manual city filtering, emergency department filter, and external map directions.
- **Emergency Assistance**: Configurable emergency helplines, click-to-call links, nearby emergency departments, and local emergency services disclaimer.
- **Multilingual Support**: English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`) with persisted language selection.
- **Care Navigation Assistant**: Non-diagnostic FAQ chatbot helping users navigate booking, doctors, hospitals, and emergency info.

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React, Framer Motion, Recharts, Leaflet / React-Leaflet, jsPDF
- **Backend**: Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, express-validator, Helmet, Multer, Nodemailer
- **Database**: MongoDB Atlas (or automatic `mongodb-memory-server` fallback in local dev/test when `MONGODB_URI` is omitted)
- **Testing & Quality**: Vitest, Supertest, ESLint

## Folder Structure

```text
healthcare-system/
  api/index.js               # Vercel serverless entry point
  scripts/seed.js            # Standalone database seeder
  server/
    config/                  # Environment & MongoDB connection
    controllers/             # Auth, Doctors, Appointments, Medical, Admin, Facilities
    middleware/              # Auth, RBAC, Validation, Error handling
    models/                  # 12 Mongoose schemas with indexes & constraints
    routes/                  # Modular REST API routes
    services/                # Email, Activity logging, Demo seed data
    app.js & index.js        # Express app & local server
  src/
    components/              # Navbar, Footer, BookingModal, ChatbotWidget, SkeletonCard
    context/                 # Auth, Theme, Language, Toast providers
    dashboards/              # Patient, Doctor, and Admin dashboards
    layouts/                 # DashboardLayout
    locales/                 # EN / HI / TE translations
    pages/                   # Home, Doctors, Hospitals, Emergency, Auth, Legal
    routes/                  # ProtectedRoute
    services/                # Axios API client
    utils/                   # jsPDF generators
  tests/api.test.js          # Automated API integration tests
```

## Local Installation & Running

```bash
cd healthcare-system
npm install
cp .env.example .env
npm run dev
```

- Frontend Dev Server: `http://localhost:5173`
- Backend API Server: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

## Available Scripts

- `npm run dev` — Start both Express API and Vite React dev server concurrently
- `npm run lint` — Run ESLint across frontend, backend, scripts, and tests
- `npm run test` — Run Vitest + Supertest API integration suite
- `npm run build` — Build production React bundle in `dist/`
- `npm run preview` — Preview production build locally
- `npm run seed` — Populate demonstration dataset

## Environment Variables

See `.env.example` for all supported variables:
- `MONGODB_URI` (MongoDB Atlas connection string; optional in local dev)
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `CLIENT_URL`, `PORT`, `NODE_ENV`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (optional)
- `VITE_EMERGENCY_NUMBER`, `VITE_AMBULANCE_NUMBER`, `VITE_HELPLINE_NUMBER`

## Demo Access (Local / Demonstration Mode)

On the Login page (`/login`), use the **Quick Demo Portal Access** buttons or these seeded accounts (password: `Demo@1234`):
- **Patient**: `patient@healthcareplus.demo`
- **Doctor**: `doctor@healthcareplus.demo`
- **Administrator**: `admin@healthcareplus.demo`

## API Endpoints

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- `GET / PATCH /api/users/profile`
- `GET /api/doctors`, `GET /api/doctors/:id`, `GET / PATCH /api/doctors/:id/availability`
- `GET / POST /api/appointments`, `GET / PATCH /api/appointments/:id`
- `GET /api/patients`
- `GET /api/hospitals`, `GET /api/departments`, `POST /api/feedback`
- `GET / POST /api/medical-records`, `GET / POST /api/prescriptions`
- `GET /api/notifications`, `PATCH /api/notifications/read-all`
- `GET /api/admin/dashboard`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle-active`, `POST /api/admin/staff`, `PATCH /api/admin/doctors/:id/approve`

## Security & Limitations

- Public registration is strictly limited to `patient` role; doctors and admins are provisioned by admins.
- Doctors can only access medical records and issue prescriptions for patients with an active or completed appointment with them.
- In serverless production (Vercel), set `MONGODB_URI` to a persistent MongoDB Atlas cluster and configure `JWT_SECRET`. Uploaded medical files in demo mode are stored as size-limited data URLs; integrate external object storage (e.g. Cloudinary/S3) for large production files.
