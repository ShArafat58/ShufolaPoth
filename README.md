<div align="center">

<img src="frontend/public/logo.png" alt="ShufolaPoth logo" width="96" />

# ShufolaPoth

### Know before you sow

An AI-assisted crop-planning platform for Bangladesh. It shows farmers and agriculture officers **which crops are getting crowded _before_ sowing**, so a price crash can be prevented instead of explained afterwards.

[![Live app](https://img.shields.io/badge/Live%20app-shufola--poth.vercel.app-1F5F3B?style=for-the-badge)](https://shufola-poth.vercel.app)

![Django](https://img.shields.io/badge/Django%205.1-092E20?logo=django&logoColor=white)
![React](https://img.shields.io/badge/React%2018-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-0EA5E9?logo=tailwindcss&logoColor=white)
![Postgres](https://img.shields.io/badge/Postgres%20(Neon)-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/backend%20tests-25%20passing-16A34A)
![Languages](https://img.shields.io/badge/UI-Bangla%20%2B%20English-DC2626)

<img src="docs/screenshots/home.png" alt="ShufolaPoth home page" width="900" />

</div>

---

## ⚡ Try it in 30 seconds

**Live app: [shufola-poth.vercel.app](https://shufola-poth.vercel.app)**

No sign-up and no password needed. Every role has a **one-click demo button**.

| Who | Where | What to tap |
|---|---|---|
| 👨‍🌾 **Farmer** (no login) | [`/farmer`](https://shufola-poth.vercel.app/farmer) | **✨ See demo** → fills Shibganj, Bogura · potato → see the red crowd meter, safer crops and AI advice |
| 👨‍💼 **Agriculture officer** | [`/officer/login`](https://shufola-poth.vercel.app/officer/login) | **🧪 Try as demo officer** → dashboard, voice survey, balance plan, send advice |
| 🛡️ **Admin** | [`/admin/login`](https://shufola-poth.vercel.app/admin/login) | **Enter as demo admin** → Bangladesh map, national charts, officers, demand entry |
| ⏳ **Time machine** | [`/time-machine`](https://shufola-poth.vercel.app/time-machine) | **▶ Play** → a replay of the real 2024-25 potato price crash |
| 📖 **Project guide** | [`/guide`](https://shufola-poth.vercel.app/guide) | The whole project explained on one page |

> 💤 The backend runs on a free server. The first request after a quiet period can take 30–60 seconds; the app shows a friendly loading screen meanwhile.<br/>
> 🌐 The app opens in Bangla, the language of its users. Tap **English** at the top to switch the whole app; the choice is remembered.

---

## 🌾 The problem

Every season the same story repeats. Last year's high-price crop gets planted by everyone, supply overshoots demand, and the price falls below the cost of growing it.

```
Good price last year → everyone plants it → supply > demand → price < cost → losses
```

The 2024-25 potato season, from the news:

| | Figure | Source |
|---|---|---|
| Retail price before planting (Oct–Nov 2024) | **Tk 75–85 / kg**, an all-time high | [The Financial Express](https://thefinancialexpress.com.bd/trade/potato-yield-at-all-time-high-price-at-decade-low-in-fy25) |
| Area planted | **521,000 ha**, a record, +14% on the year before | [The Daily Star](https://www.thedailystar.net/business/news/potato-growers-risk-huge-losses-prices-dip-3799496) |
| Production vs demand | **11.5 million t** grown vs about **9 million t** needed | [The Daily Star](https://www.thedailystar.net/news/bangladesh/agriculture/news/potato-farmers-stare-losses-prices-dip-4111026) |
| Field price at harvest (Mar 2025) | sold at **Tk 12–14 / kg**, cost **Tk 20–22 / kg** | [The Financial Express](https://today.thefinancialexpress.com.bd/print/potato-price-slump-brings-farmers-to-their-knees-1741196321) |

At the same time the country **imports** wheat, maize, pulses, oilseeds and garlic. The land is there; it is planted with the wrong crop at the wrong moment.

**This is a coordination problem, not a weather problem.** Every farmer decides alone while looking at the same signal (last year's price). Nobody can see what everyone else is about to plant.

---

## 💡 The solution

ShufolaPoth collects **planting plans before sowing**, adds them up per upazila and compares them with demand. The result is a **crowd meter**.

| | |
|---|---|
| 🧭 **Know first** | Before buying seed, a farmer sees what share of local demand is already being planted. |
| 👥 **Everyone's plans in one place** | Plans come from farmers themselves, from officers' forms, and from **voice surveys**. |
| ⚖️ **Balance, not just warnings** | The app works out **how many bigha should move from which crop to which**, per farmer, and the officer sends it as a message. |

### Three roles

The roles follow how farm information already moves in Bangladesh: farmer → Sub-Assistant Agriculture Officer (SAAO) → district and national oversight.

| 👨‍🌾 Farmer | 👨‍💼 Agriculture officer (SAAO) | 🛡️ Admin |
|---|---|---|
| No login, no phone number. Sends a plan in **3 steps** | JWT login; works **only in their own upazila** | System admin (no public sign-up) |
| Crowd meter 🟢🟡🔴 with the reason and the news source | Upazila dashboard: alerts, crowd per crop, land-share chart, recent plans | **Bangladesh map**: districts sized by farmers, coloured by risk |
| Safer crops for **their** land type and water | 🎙️ **Voice survey**: speak in Bangla → speech-to-text → AI splits it into farmer rows → review → save | National charts: crops, divisions, plans per day, advice results |
| Plain-language AI advice, 🔊 read aloud | ⚖️ **Balance plan**: excess bigha per crop and per farmer | A daily "what to do" list |
| Officer messages with **"I will follow / think later"** replies | 📨 **AI-polished advice** to all farmers, one crop's farmers, or one farmer | Officer activity |
| | 🔗 WhatsApp share link with their upazila pre-filled | 📏 **Enter real upazila demand**, so the meter runs on local numbers |

---

## 🧠 How the crowd meter works

The maths is plain code. AI never decides the risk.

```text
planned tonnes  = Σ (planned bigha × yield t/bigha)        for one crop, upazila, season
ratio           = planned tonnes ÷ demand tonnes
risk            = low (≤ 90%) · medium (≤ 110%) · high (> 110%)
excess bigha    = (planned tonnes − demand) ÷ yield         → balance plan
per-farmer move = excess × farmer's share of the crop, rounded to ½ bigha
```

There is **always a result**, and the user always sees which basis was used:

1. **Upazila demand** (entered by the admin, or a demo baseline) → the ratio above.
2. **Upazila share**: no demand data but 5+ plans → the crop's share of all planned land, never lower than the national signal.
3. **National market signal**: few local plans → a sourced country-level signal per crop ([`national_signal.json`](backend/data/seed/national_signal.json), 15 crops, each with a news link).

---

## 🤖 Where AI is used, and where it is not

AI turns **people's words into data** and **data into people's words**. It never does the maths.

| Feature | Model | Guard |
|---|---|---|
| 🎙️ Bangla speech → text | Groq **Whisper large-v3** | The officer can edit the text before using it |
| 🧩 Survey text → farmer rows (shatak / katha / acre → bigha) | Groq gpt-oss (JSON mode) | Server keeps only known crops and sane areas; a **rule-based parser** takes over if AI finds nothing or is down |
| 💬 Farmer advice | Groq gpt-oss → Gemini → OpenRouter | **Number guard**: if the text contains any number that is not in the facts, it is rejected and a rule-based text is shown |
| ✍️ Officer note → polished message (Bangla + English) | same chain | Same number guard; the officer edits the message and confirms with a second tap |

- A **provider chain** (Groq → Gemini → OpenRouter) with an answer cache keeps the app inside free tiers.
- Every AI feature has a **non-AI fallback**, so the app keeps working even if every AI service is down.

---

## 🧪 Data honesty

| Data | Status |
|---|---|
| National production, demand and price figures | ✅ **Real**, each with a news link in the app |
| 8 divisions, 64 districts, 495 upazilas | ✅ **Real** |
| Plans you submit | ✅ **Real**, counted as entered |
| Farmers and demand in the 4 demo upazilas | 🧪 **Sample**, marked 🧪 everywhere; replaced when the admin enters real demand |
| An officer's optional "sample farmers" | 🧪 **Sample**, marked 🧪, removable in one click |

---

## 🏗️ Architecture

```mermaid
flowchart LR
  F[👨‍🌾 Farmer<br/>no login] --> UI
  O[👨‍💼 Officer<br/>JWT] --> UI
  A[🛡️ Admin<br/>JWT] --> UI
  subgraph Vercel
    UI[React + TypeScript + Tailwind<br/>Bangla / English]
  end
  UI --> API
  subgraph Render
    API[Django REST API]
    ENG[Crowd engine<br/>+ balance plan]
    AIR[AI router<br/>Groq → Gemini → OpenRouter<br/>cache + number guard]
    API --> ENG
    API --> AIR
  end
  API --> DB[(Postgres · Neon)]
  AIR -.-> W[Groq Whisper]
```

### Built with

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Motion, i18next | Fast and typed; smooth animation; Bangla first, English in one tap |
| Backend | Django 5.1, Django REST Framework, SimpleJWT | Mature authentication; one app per domain |
| Database | PostgreSQL on Neon | Free tier |
| AI | Groq (Whisper, gpt-oss), Google Gemini, OpenRouter | Free tiers, with fallbacks |
| Hosting | Vercel (frontend), Render (backend) | Free tiers |

Charts, the Bangladesh map and the gauges are **hand-built SVG**; no chart or map library is used.

<details>
<summary><b>📁 Folder structure</b></summary>

```text
ShufolaPoth/
├── backend/
│   ├── config/                 settings, URLs, health check
│   ├── apps/
│   │   ├── accounts/           roles, JWT login, demo login, officer sign-up
│   │   ├── geo/                divisions → districts → upazilas
│   │   ├── crops/              crops, seasons, demand baselines, seed command
│   │   ├── farmers/            farmer plans, result summary, advisory replies
│   │   ├── planning/
│   │   │   ├── engine/         crowd.py (meter), balance.py (balance plan)
│   │   │   ├── advice.py       farmer advice + number guard
│   │   │   ├── survey.py       voice survey: transcribe, parse, save
│   │   │   ├── advice_views.py officer messages and history
│   │   │   ├── starter.py      national market picture, sample data
│   │   │   └── admin_views.py  national overview, officers, demand
│   │   └── ai/                 provider chain, prompts, speech-to-text, cache
│   └── data/seed/              crops, geography, national_signal.json
├── frontend/
│   └── src/
│       ├── pages/              public · farmer · officer · admin
│       ├── components/         ui · landing · charts · officer · farmer · voice
│       ├── i18n/locales/       bn.json, en.json
│       └── services/           typed API clients
└── docs/                       sources, screenshots
```
</details>

<details>
<summary><b>🔌 Main API endpoints</b></summary>

| Method | Path | Who |
|---|---|---|
| GET | `/api/geo/divisions/` · `districts/?division=` · `upazilas/?district=` | public |
| GET | `/api/crops/` | public |
| POST | `/api/farmers/plans/` | farmer (no login) |
| GET | `/api/farmers/<id>/` · `<id>/advice/?lang=en` | farmer |
| POST | `/api/farmers/<id>/advisories/<aid>/` | farmer reply |
| POST | `/api/auth/register/` · `login/` · `demo-login/` · `refresh/` · GET `me/` | authentication |
| GET | `/api/officer/dashboard/` · `farmers/` · `balance/` · `market/` | officer (own upazila) |
| POST | `/api/officer/survey/transcribe/` · `parse/` · `save/` | officer |
| POST | `/api/officer/advice/draft/` · `send/` · `recipients/` · GET `advice/` | officer |
| GET | `/api/manage/overview/` · `officers/` · GET/POST `demand/` | admin |
</details>

---

## ♿ Accessibility and UX

- Bangla first, with Bangla digits; English in one tap.
- Large tap targets (44 px+), visible focus rings, and screen-reader labels (`aria-required`, `aria-live`, `aria-pressed`).
- Animations respect `prefers-reduced-motion`.
- Loading, empty and error states on every page, with retry buttons.
- Checked at 360 px, 375 px, 768 px and desktop widths.
- No login for farmers, and read-aloud advice for people who prefer listening.
- All secrets live in git-ignored `.env` files; only `.env.example` templates are in the repository.

---

## 🛠️ AI tools used to build this project

- **Claude (Anthropic):** planning, code and review
- **Google Antigravity:** AI coding IDE

---

<div align="center">

Built for the **TechArenaX Vibe Coding Challenge — Season 01** by Team **Technologia_401**.<br/>
Data sources and third-party licences: [`docs/sources.md`](docs/sources.md)

**ShufolaPoth — Know before you sow** 🌱

</div>
