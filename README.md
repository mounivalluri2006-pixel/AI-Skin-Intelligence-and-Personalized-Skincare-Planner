# AI Skin Intelligence & Personalized Skincare Planner

An enterprise-grade, full-stack dermatological wellness and AI skincare intelligence platform. The system pairs deep convolutional neural network (CNN) image classification with explainable **Grad-CAM attention heatmaps**, a 5-factor weighted clinical skin health scoring engine, allergy-safe personalized morning and evening routine planning, formulation compatibility matching, longitudinal progress analytics, and multi-role collaborative portals.

---

## 1. Project Overview

The **AI Skin Intelligence & Personalized Skincare Planner** bridges clinical cosmetic science and transparent artificial intelligence. Rather than offering generic product lists or static questionnaires, the platform evaluates:
- **Biometric Skin Profile**: Skin type, active concern severity, confirmed allergies, and chemical sensitivities.
- **Computer Vision Analysis**: Facial image inference classifying 8 epidermal condition classes with Grad-CAM heatmaps showing exact neural focus zones.
- **Circadian Rhythms & Lifestyle**: Exercise frequency, diet pattern, oxidative exposures (smoking, alcohol), stress levels, sleep restorative cycles, and fluid hydration turgor.
- **Safety & Allergy Filtration**: Automatic exclusion of declared allergens (e.g. fragrance, essential oils, salicylates) across all recommendations.
- **Financial Stratification**: Routine recommendations segmented into Budget ($15-$35/mo), Moderate ($40-$75/mo), and Premium ($80-$180+/mo) tiers with monthly cost estimations and smart alternative swaps.

> **Medical Disclaimer**: This platform provides AI-assisted skincare information and personalized planning for educational and wellness purposes. It is **not a medical diagnostic tool** and does not replace professional medical advice.

---

## 2. Tech Stack

- **Frontend**:
  - React 18, TypeScript, Vite
  - Tailwind CSS with luxury skincare design tokens (soft ivory `#FAF8F5`, warm beige `#F5EFEB`, soft rose `#E8B4B8`, muted sage `#8FA89B`, charcoal `#2D312E`)
  - Lucide React icons
  - Recharts for time-series trend analytics
  - Canvas Confetti for milestone celebrations
  - Responsive layout (mobile bottom navigation + desktop collapsible sidebar)
- **Backend**:
  - Python 3.11+ / FastAPI
  - SQLAlchemy 2.0 ORM
  - Pydantic v1/v2 schemas
  - JWT Authentication (`pyjwt`) with `bcrypt` password hashing
  - Native PDF generation (`reportlab`) and Excel generation (`openpyxl`)
  - Image preprocessing & Grad-CAM visualization (`Pillow`, `numpy`, `matplotlib`)
- **Database**:
  - PostgreSQL (production containerized) with seamless SQLite local fallback (`sqlite:///./skincare.db`)
- **Containerization**:
  - Docker & Docker Compose

---

## 3. Architecture & Folder Structure

```
c:\major/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app entrypoint, CORS, router mounting
│   │   ├── config.py                # Environment configuration
│   │   ├── auth/                    # Bcrypt hashing & JWT token dependencies
│   │   ├── database/                # Session factory, auto-seeder, schema init
│   │   ├── models/                  # 20+ SQLAlchemy relational tables
│   │   ├── schemas/                 # Pydantic validation models
│   │   ├── routers/                 # Endpoints: auth, profile, skin, routine, products, etc.
│   │   └── services/                # AI Grad-CAM service, scoring engine, recommendation layer, PDF/Excel
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/              # Navbar, Sidebar, MobileNav, HealthScoreGauge, GradCAMViewer, BeforeAfterSlider
│   │   ├── contexts/                # AuthContext, ToastContext
│   │   ├── pages/                   # Public, Auth, Onboarding (7 steps), App modules, Role Dashboards
│   │   ├── services/api.ts          # API client with token interceptor
│   │   └── types/index.ts           # TypeScript interfaces
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## 4. Key Features

1. **7-Step Onboarding Wizard**: Gathers basic profile, skin type, active concerns, confirmed allergies, lifestyle habits, sleep duration, hydration volume, and budget tiers.
2. **5-Factor Weighted Skin Health Score**:
   $$\text{Score} = \text{Condition}(35\%) + \text{Lifestyle}(20\%) + \text{Sleep}(15\%) + \text{Adherence}(20\%) + \text{Hydration}(10\%)$$
3. **Explainable AI with Grad-CAM**: Dual-view facial image and attention heatmap highlighting regions contributing to condition detection.
4. **Circadian Morning / Evening / Weekly Protocols**: Actionable steps specifying product type, active ingredient, application instructions, frequency, and safety notes.
5. **Interactive Weekly Planner**: Monday–Sunday tracking adherence %, completed/pending/missed badges, and skip/reschedule controls.
6. **Formulation Intelligence & Comparison**: Filter 7 product categories by budget, active ingredients, and rating, with side-by-side comparison tables.
7. **"Is this ingredient suitable for me?" Checker**: Real-time evaluation of actives (Retinoids, Vitamin C, Niacinamide, Salicylic Acid, Ceramides) returning *Suitable*, *Use With Caution*, or *Avoid*.
8. **Interactive Before / After Photo Slider**: Draggable split-view slider tracking transformation over time.
9. **Real PDF & Excel Document Exports**: Native compiled downloads with clinical summaries.
10. **4 Multi-Role Collaborative Portals**:
    - **User**: Personal dashboard, routines, progress tracking.
    - **Consultant**: Client roster, active protocols, barrier adjustment notes.
    - **Dermatologist**: Patient screenings, AI assessment reviews with *"Professional Review Required"* certification.
    - **Admin**: System telemetry, catalog management, platform growth charts, audit logs.

---

## 5. Instant Demo Logins (1-Click)

On the **Sign In** page, use the **Instant 1-Click Demo** buttons or credentials:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **User (Patient)** | `user@skincare.ai` | `Password123!` | Personal Dashboard, Routine, Analysis, Progress |
| **Skincare Consultant** | `consultant@skincare.ai` | `Password123!` | Consultant Portal, Client Roster, Notes |
| **Dermatologist** | `dermatologist@skincare.ai` | `Password123!` | Clinical Review, MD Certification |
| **Administrator** | `admin@skincare.ai` | `Password123!` | System Analytics, User Directory, Audit Logs |

---

## 6. How to Run Locally

### Prerequisites
- Node.js (v18+) and npm
- Python (v3.10+)

### Step 1: Start the Backend
```bash
cd backend
# Optional: create and activate virtual environment
# python -m venv venv
# .\venv\Scripts\Activate.ps1

pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The database will automatically initialize and seed sample products, ingredients, demo users, and routines on startup!
- API root: `http://localhost:8000`
- Interactive OpenAPI Docs: `http://localhost:8000/api/docs`

### Step 2: Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 7. Docker Deployment

Deploy the entire production stack (PostgreSQL 16, FastAPI backend, and Nginx frontend) with a single command:

```bash
docker-compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- PostgreSQL: `localhost:5432`

---

## 8. API Endpoints Reference

- **Auth**:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/demo-login/{role_name}`
  - `GET /api/auth/me`
- **Profile & Onboarding**:
  - `GET /api/profile` / `PUT /api/profile`
  - `GET /api/skin-profile` / `PUT /api/skin-profile`
  - `POST /api/onboarding`
- **AI Skin Intelligence**:
  - `POST /api/skin/analyze` (multipart/form-data facial image)
  - `GET /api/skin/assessments`
  - `GET /api/skin-score`
- **Routines & Planning**:
  - `GET /api/routine`
  - `POST /api/routine/generate`
  - `GET /api/routine/planner`
- **AI Chatbot & Assistant**:
  - `POST /api/chat` (Conversational assistant with full project domain knowledge)
  - `GET /api/chat/starter-prompts` (Categorized starter prompts)
  - `POST /api/routine/{step_id}/complete`
  - `GET /api/planner`
- **Products & Ingredients**:
  - `GET /api/products`
  - `POST /api/products/compare`
  - `GET /api/ingredients`
  - `POST /api/ingredients/check`
- **Progress & Before/After**:
  - `GET /api/progress`
  - `POST /api/progress/before-after`
- **Reports**:
  - `POST /api/reports`
  - `GET /api/reports/{id}/download-pdf`
  - `GET /api/reports/{id}/download-excel`
- **Role Dashboards**:
  - `GET /api/consultant/dashboard`
  - `GET /api/dermatologist/dashboard`
  - `GET /api/admin/analytics`

---

## 9. License & Medical Notice

Licensed under MIT. **Informational & wellness planning tool only. Consult a board-certified dermatologist for medical diagnosis and treatment.**
