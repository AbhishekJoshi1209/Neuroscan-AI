# 🧠 NeuroScan AI — Early-Stage Dementia Detection Tool

An AI-powered web-based cognitive screening application that assesses memory, attention, speech, and visuospatial skills to detect early signs of cognitive decline. Features an immersive Three.js 3D brain visualization, interactive cognitive tests, risk scoring with age-adjusted baselines, and multi-language support.

> ⚠️ **Disclaimer:** This tool is designed for research and educational purposes only. It is **not** a medical diagnostic device. Consult a qualified healthcare professional for clinical evaluation.

---

## ✨ Features

### 🎮 Interactive 3D Visualization
- Procedurally generated **particle brain** (4,000+ particles) with Three.js
- Neural connection lines with pulsing animations
- Bloom post-processing and mouse-reactive particles
- Neural network visualization on results page, color-coded by risk level

### 🧪 Cognitive Screening Tests

| Test | Domain | Method |
|------|--------|--------|
| **Memory** | Short-term recall, working memory | Word recall (8 words) + 4×4 pattern grid reproduction |
| **Attention** | Focus, processing speed, executive function | Trail making (connect numbered nodes) + digit span recall |
| **Speech** | Verbal fluency, language processing | 60-second animal naming via Web Speech API with AI analysis |
| **Visuospatial** | Spatial reasoning, constructional ability | Canvas-based clock drawing test (draw 11:10) |

### 📊 AI Risk Scoring Engine
- **Weighted composite scoring** across four cognitive domains
- **Age-adjusted normative baselines** for 5 age groups (under 50 through 80+)
- **Three risk tiers:** Low (0–20), Moderate (21–45), High (46–100)
- **Clinical recommendations** generated per risk level
- Historical trend tracking with visual charts

### 🔐 Authentication & Security
- JWT-based stateless authentication with httpOnly cookies
- Passwords hashed with bcrypt (12 salt rounds)
- Parameterized SQL queries to prevent injection
- Protected API routes with middleware guards

### 🌐 Vernacular Language Support
- **English**, **हिन्दी (Hindi)**, **தமிழ் (Tamil)**, **తెలుగు (Telugu)**, **বাংলা (Bengali)**
- Runtime language switching — updates all UI text dynamically
- Speech recognition adapts to selected language

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Vanilla HTML/CSS/JS, Three.js (r170) |
| **3D Engine** | Three.js with EffectComposer (Bloom post-processing) |
| **Build Tool** | Vite 6 |
| **Backend** | Node.js, Express 4 |
| **Database** | SQLite via better-sqlite3 |
| **Authentication** | JSON Web Tokens (jsonwebtoken) + bcrypt |
| **Speech** | Web Speech API (SpeechRecognition) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ ([download](https://nodejs.org/))
- **npm** (comes with Node.js)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/dementia-detection-tool.git
cd dementia-detection-tool

# 2. Install dependencies
npm install

# 3. Seed the database with demo data
npm run seed

# 4. Start the development servers
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000

### Demo Credentials

| Username | Password | Age | Language |
|----------|----------|-----|----------|
| `demo_user` | `demo123` | 65 | English |
| `priya_sharma` | `priya123` | 72 | Hindi |
| `raj_kumar` | `raj12345` | 58 | English |

---

## 📁 Project Structure

```
DTM/
├── index.html                    # SPA entry point
├── package.json                  # Dependencies & scripts
├── vite.config.js                # Vite config with API proxy
├── .env                          # JWT secret & server port
│
├── server/                       # ── Backend ──
│   ├── index.js                  # Express server entry
│   ├── db.js                     # SQLite initialization & schema
│   ├── seed.js                   # Demo data seeder
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js               # Register / Login / Logout / Profile
│   │   ├── tests.js              # Test sessions & result submission
│   │   └── results.js            # History, stats & session details
│   └── services/
│       └── riskEngine.js         # Risk score calculation engine
│
└── src/                          # ── Frontend ──
    ├── main.js                   # SPA router & app initialization
    ├── styles/
    │   └── main.css              # Design system & components
    ├── utils/
    │   ├── api.js                # API client (fetch wrapper)
    │   └── i18n.js               # Internationalization (5 languages)
    ├── three/
    │   ├── brainScene.js         # 3D particle brain visualization
    │   └── neuralNetwork.js      # 3D neural network (results page)
    ├── components/
    │   └── navbar.js             # Navigation bar with language selector
    └── pages/
        ├── landing.js            # Landing page with 3D hero
        ├── auth.js               # Login / Registration forms
        ├── dashboard.js          # User dashboard with stats
        ├── testHub.js            # Test selection hub
        ├── results.js            # Risk results & domain breakdown
        └── tests/
            ├── memoryTest.js     # Word recall + pattern grid
            ├── attentionTest.js  # Trail making + digit span
            ├── speechTest.js     # Verbal fluency (Web Speech API)
            └── visuospatialTest.js # Clock drawing (canvas)
```

---

## 🗄️ Database Schema

```sql
users              -- User accounts with language preferences
test_sessions      -- Assessment session tracking
test_results       -- Individual test scores per session
risk_scores        -- Composite risk scores with domain breakdown
```

All tables use foreign key relationships with cascade deletion. The database file (`dementia_detection.db`) is created automatically on first run.

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create new account |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out (clear cookie) |
| `GET` | `/api/auth/me` | Get current user profile |
| `PUT` | `/api/auth/language` | Update language preference |

### Cognitive Tests
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/tests/session` | Create new test session |
| `POST` | `/api/tests/submit` | Submit individual test result |
| `PUT` | `/api/tests/session/:id/complete` | Complete session & calculate risk |
| `GET` | `/api/tests/session/:id` | Get session status |

### Results
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/results/history` | Assessment history (last 20) |
| `GET` | `/api/results/session/:id` | Detailed session results |
| `GET` | `/api/results/latest` | Most recent assessment |
| `GET` | `/api/results/stats` | Summary statistics |

---

## 🧮 Risk Scoring Algorithm

The risk engine uses a **weighted composite model**:

| Domain | Weight | What It Measures |
|--------|--------|-----------------|
| Memory | 30% | Short-term recall, pattern recognition |
| Attention | 25% | Processing speed, executive function |
| Speech | 25% | Verbal fluency, semantic clustering |
| Visuospatial | 20% | Spatial reasoning, constructional ability |

Scores are compared against **age-adjusted normative baselines**:

| Age Group | Memory | Attention | Speech | Visuospatial |
|-----------|--------|-----------|--------|--------------|
| Under 50 | 90% | 92% | 95% | 90% |
| 50–59 | 85% | 88% | 92% | 85% |
| 60–69 | 78% | 82% | 88% | 78% |
| 70–79 | 70% | 75% | 82% | 70% |
| 80+ | 60% | 65% | 75% | 60% |

---

## 🧾 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend + frontend concurrently |
| `npm run dev:server` | Start Express backend only |
| `npm run dev:client` | Start Vite frontend only |
| `npm run build` | Build production bundle |
| `npm run seed` | Seed database with demo users & data |
| `npm start` | Start production server |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-test`)
3. Commit your changes (`git commit -m 'Add new cognitive test'`)
4. Push to the branch (`git push origin feature/new-test`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ for cognitive health awareness<br>
  <strong>NeuroScan AI</strong> — Because early detection saves lives
</p>
