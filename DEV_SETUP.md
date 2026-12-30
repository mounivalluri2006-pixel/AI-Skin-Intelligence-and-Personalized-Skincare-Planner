# Development Setup & Credentials Guide

This document describes the local development configuration, initial role-based login accounts, password reset flow, and automatic daily notification scheduler for **AI Skin Intelligence & Personalized Skincare Planner**.

> **Security Notice:** Keep this document strictly for local development and testing. Rotate all passwords and configure a strong `JWT_SECRET` and `COOKIE_SECURE=true` before any production deployment. Passwords are stored exclusively as salted `bcrypt` hashes in the database and are **never** embedded in frontend code.

---

## 1. Environment Configuration

Backend environment variables live in `backend/.env` (excluded from source control; template at `backend/.env.example`):

| Variable | Description | Default (Local Dev) |
|---|---|---|
| `ENV` | Runtime mode (`development` or `production`) | `development` |
| `TIMEZONE` | Scheduler & notification display timezone | `Asia/Kolkata` |
| `ENABLE_DEMO_LOGIN` | Passwordless demo endpoint flag (keep `false`) | `false` |
| `DATABASE_URL` | SQLAlchemy DB connection string | `sqlite:///./skincare.db` |
| `ELENA_PASSWORD` | Initial seed password for Elena (`USER`) | Set in `backend/.env` |
| `SOPHIA_PASSWORD` | Initial seed password for Dr. Sophia (`CONSULTANT`) | Set in `backend/.env` |
| `MARCUS_PASSWORD` | Initial seed password for Dr. Marcus (`DERMATOLOGIST`) | Set in `backend/.env` |
| `SARAH_PASSWORD` | Initial seed password for Sarah (`ADMIN`) | Set in `backend/.env` |

---

## 2. Initial Role Login Accounts

Each account has a separate username, email, password, and strict role-based dashboard redirect. Users may sign in using **either their Username or Email**.

| Display Name | Username | Email | Role | Password | Default Dashboard |
|---|---|---|---|---|---|
| **Elena** | `Elena` | `user@skincare.ai` | `USER` | `Elena@Skin2026!` | `/dashboard` |
| **Dr. Sophia** | `Dr. Sophia` | `consultant@skincare.ai` | `CONSULTANT` | `Sophia@Care2026!` | `/consultant` |
| **Dr. Marcus** | `Dr. Marcus` | `dermatologist@skincare.ai` | `DERMATOLOGIST` | `Marcus@Derm2026!` | `/dermatologist` |
| **Sarah** | `Sarah` | `admin@skincare.ai` | `ADMIN` | `Sarah@Admin2026!` | `/admin` |

### Role Authorization Rules
- **Elena (`USER`)**: Accesses `/dashboard`, skincare tools, notifications, profile, and settings. Blocked from `/consultant`, `/dermatologist`, and `/admin`.
- **Dr. Sophia (`CONSULTANT`)**: Accesses `/consultant` and shared tools/notifications/settings. Blocked from `/dermatologist` and `/admin`.
- **Dr. Marcus (`DERMATOLOGIST`)**: Accesses `/dermatologist` and shared tools/notifications/settings. Blocked from `/consultant` and `/admin`.
- **Sarah (`ADMIN`)**: Full administrative access to all four dashboards (`/admin`, `/dashboard`, `/consultant`, `/dermatologist`), account/role/notification/activity management.
- Self-registration (`/register`) always creates a `USER` account.

---

## 3. Password Management & Reset Flow

- **Forgot / Reset Password (`/forgot-password`)**:
  1. Enter your username or registered email (`POST /api/auth/forgot-password`).
  2. A cryptographically secure SHA-256 hashed reset token is created with a 30-minute expiry. In local `development` mode (no SMTP configured), the token is displayed for immediate testing.
  3. Set a new password (minimum 8 characters, `POST /api/auth/reset-password`). All previous refresh tokens are automatically revoked.
- **Change Password (`/settings`)**:
  - Authenticated users can change their password after verifying their current password (`POST /api/auth/change-password`).
- **Logout**:
  - Clicking **Logout** revokes the server-side refresh token, clears the HttpOnly cookie, and clears client storage.

---

## 4. Daily Notification Scheduler (`Asia/Kolkata`)

- The FastAPI lifespan starts an async background scheduler aligned to **`Asia/Kolkata` (IST)**.
- Notifications are generated automatically per role:
  - **`USER`**: Morning skincare reminder, hydration check-in (from 10:00 AM IST), and evening recovery ritual (from 7:00 PM IST).
  - **`CONSULTANT`**: Daily client roster digest and barrier follow-up alert.
  - **`DERMATOLOGIST`**: Daily clinical review queue summary and AI screening advisory digest.
  - **`ADMIN`**: Daily platform health digest and security audit check.
- **Duplicate Prevention**: Each notification uses a unique database `dedup_key` (`{user_id}:{YYYY-MM-DD}:{notification_type}`) so repeated scheduler runs or manual checks never produce duplicates.
- **Manual Check**: Users can click **Check Daily** in `/notifications` (`POST /api/notifications/trigger-daily`).
- **UI Features**: Bell icon with live unread count in the navbar, preview dropdown, All / Unread / Read tabs, IST date & time display, Mark as Read, Mark All as Read, Clear History with confirmation modal, and DB-persisted reminder preferences.

---

## 5. Running Locally

### Backend (FastAPI + Uvicorn)
```powershell
Set-Location backend
C:\ProgramData\anaconda3\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- API Docs: `http://localhost:8000/api/docs`
- Health Check: `http://localhost:8000/api/health`

### Frontend (React + Vite)
```powershell
$env:PATH = "$env:LOCALAPPDATA\Programs\nodejs;$env:PATH"
Set-Location frontend
npm.cmd run dev
```
- App URL: `http://localhost:5173`
