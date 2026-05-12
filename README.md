# FitFusion — AI Virtual Try-On Platform

> The most advanced AI-powered fashion try-on platform. Photorealistic renders, real-time AR, outfit AI, and your personal style assistant — all in one place.

---

## Stack at a glance

| Layer | Technology |
|---|---|
| Web frontend | Next.js 14 (App Router) · TailwindCSS · Framer Motion · Three.js |
| Mobile | React Native + Expo (iOS & Android) |
| Backend API | Python FastAPI · SQLAlchemy · Alembic |
| Database | PostgreSQL 16 |
| Cache / Queue | Redis 7 · Celery |
| Image storage | Cloudinary (primary) · AWS S3 (fallback) |
| Try-on AI | IDM-VTON / CatVTON · ControlNet · IP-Adapter |
| Segmentation | Segment Anything Model (SAM ViT-H) |
| Pose estimation | OpenPose / MediaPipe Pose |
| Recommendations | Claude API (claude-opus-4-7) |
| Proxy | Nginx |
| Containerisation | Docker + Docker Compose |

---

## Directory structure

```
fitfusion/
├── web/                   # Next.js 14 web app
│   ├── app/
│   │   ├── (auth)/        # login · register
│   │   └── (main)/        # home · try-on · wardrobe · outfit-builder
│   │                      #        saved-looks · recommendations · settings
│   ├── components/
│   │   ├── ui/            # Button · Modal · Navigation · LoadingSpinner
│   │   ├── try-on/        # TryOnCanvas · ComparisonSlider
│   │   ├── wardrobe/      # ClothingCard · WardrobeGrid
│   │   └── social/        # ShareModal
│   ├── hooks/             # useCamera · useTryOn · useWardrobe · useMediaPipe
│   └── lib/               # api client · zustand store · utils
│
├── backend/               # FastAPI
│   ├── api/routes/        # auth · wardrobe · try_on · outfits · recommendations
│   ├── core/              # config · security (JWT + bcrypt)
│   ├── database/          # SQLAlchemy models · Alembic migrations
│   ├── schemas/           # Pydantic request / response schemas
│   ├── services/
│   │   ├── ai/            # try_on_service · segmentation_service · recommendation_service
│   │   └── storage_service.py
│   └── workers/           # Celery tasks (GPU queue · CPU queue)
│
├── mobile/                # Expo React Native
│   └── app/(tabs)/        # index · try-on · wardrobe · outfits · profile
│
├── nginx/nginx.conf        # Reverse proxy + rate limiting
└── docker-compose.yml     # Full stack orchestration
```

---

## Quick start (Docker — recommended)

### Prerequisites
- Docker Desktop ≥ 24 with Compose v2
- NVIDIA GPU + drivers + nvidia-container-toolkit *(optional — CPU fallback available)*

### 1 — Clone & configure

```bash
git clone https://github.com/your-org/fitfusion.git
cd fitfusion
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
SECRET_KEY=<long-random-string>       # openssl rand -hex 32
CLOUDINARY_CLOUD_NAME=<your-name>
CLOUDINARY_API_KEY=<key>
CLOUDINARY_API_SECRET=<secret>
```

### 2 — Download AI model weights *(optional — enables real renders)*

```bash
mkdir -p backend/models

# SAM ViT-H (2.4 GB)
wget -P backend/models \
  https://dl.fbaipublicfiles.com/segment_anything/sam_vit_h_4b8939.pth
mv backend/models/sam_vit_h_4b8939.pth backend/models/sam_vit_h.pth

# IDM-VTON (via HuggingFace — ~8 GB)
pip install huggingface_hub
python -c "
from huggingface_hub import snapshot_download
snapshot_download('yisol/IDM-VTON', local_dir='backend/models/idm_vton')
"
```

### 3 — Start everything

```bash
# Without GPU (CPU-only, slower renders)
docker compose up --build

# With NVIDIA GPU
docker compose --profile gpu up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:3000 |
| API docs | http://localhost:8000/docs |
| Celery monitor | http://localhost:5555 |

---

## Local development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # fill in your values

# Start PostgreSQL & Redis (or use Docker for just these)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=fitfusion_pass -e POSTGRES_DB=fitfusion postgres:16-alpine
docker run -d -p 6379:6379 redis:7-alpine

# Run migrations
alembic upgrade head

# Start API
uvicorn main:app --reload --port 8000

# Start Celery workers (separate terminals)
celery -A workers.celery_app worker -Q cpu -c 4 --loglevel=info
celery -A workers.celery_app worker -Q gpu -c 1 --loglevel=info  # GPU machine
```

### Web

```bash
cd web
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev  # → http://localhost:3000
```

### Mobile

```bash
cd mobile
npm install
npx expo start
# Press i for iOS simulator · a for Android emulator · scan QR for device
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `REDIS_URL` | Redis URL for caching | ✅ |
| `SECRET_KEY` | JWT signing key (≥ 32 chars) | ✅ |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | ✅ |
| `CLOUDINARY_API_KEY` | Cloudinary API key | ✅ |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | ✅ |
| `SAM_CHECKPOINT` | Path to SAM model weights | Optional |
| `TRYON_MODEL_PATH` | Path to IDM-VTON model dir | Optional |
| `AWS_ACCESS_KEY_ID` | AWS key (S3 alternative to Cloudinary) | Optional |
| `DEBUG` | Enable API docs and verbose logging | Optional |

### Web (`web/.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXTAUTH_SECRET` | NextAuth JWT secret |
| `NEXTAUTH_URL` | App base URL (for OAuth callbacks) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret |
| `GITHUB_ID` | GitHub OAuth app ID |
| `GITHUB_SECRET` | GitHub OAuth secret |

---

## API overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create account |
| `POST` | `/auth/login` | Get JWT token |
| `GET` | `/auth/me` | Current user profile |
| `GET` | `/wardrobe` | List clothing items |
| `POST` | `/wardrobe/upload` | Upload + AI-segment clothing |
| `PATCH` | `/wardrobe/:id` | Update item metadata |
| `DELETE` | `/wardrobe/:id` | Delete item |
| `POST` | `/wardrobe/:id/favorite` | Toggle favourite |
| `POST` | `/try-on/submit` | Submit try-on job (async) |
| `GET` | `/try-on/status/:id` | Poll job status |
| `GET` | `/try-on/history` | Past renders |
| `GET` | `/outfits` | List saved outfits |
| `POST` | `/outfits` | Create outfit |
| `GET` | `/recommendations` | AI outfit recommendations |
| `POST` | `/recommendations/refresh` | Regenerate recommendations |

All authenticated routes require `Authorization: Bearer <token>` header.

---

## AI pipeline

```
User photo + Clothing images
        │
        ▼
  Pose Estimation (OpenPose / MediaPipe)
        │ body keypoints
        ▼
  Clothing Segmentation (SAM ViT-H)
        │ garment mask + transparent PNG
        ▼
  Geometric Warping (TPS / affine)
        │ aligned garment on body
        ▼
  Diffusion Refinement (SD 1.5 + ControlNet + IP-Adapter)
        │ photorealistic composite
        ▼
  Background Replacement (optional, rembg + presets)
        │
        ▼
  Upscaling (Real-ESRGAN ×2)
        │
        ▼
  Final PNG → Cloudinary CDN
```

Inference runs in a dedicated Celery `gpu` queue. The web API returns a `job_id` immediately (202 Accepted) and the frontend polls `/try-on/status/:id` every 2.5 s.

---

## Key features

- **Virtual Try-On** — photorealistic renders using IDM-VTON / CatVTON diffusion
- **Clothing Segmentation** — SAM-powered background removal, auto-classification via CLIP
- **Outfit Layering** — drag-and-drop reordering, shirt under jacket support
- **Before / After Comparison** — interactive slider
- **AR Live Mode** — real-time overlay via MediaPipe Pose + canvas compositing
- **AI Recommendations** — personalised outfits generated by Claude claude-opus-4-7
- **Wardrobe Management** — grid / list views, tags, favorites, full-text search
- **Social Sharing** — export PNG, share link, Twitter / Instagram
- **3D Avatar** — avatar model planned (Three.js + React Three Fiber scaffolded)
- **Fit Simulation** — slim / regular / oversized scale presets

---

## Deployment (production)

1. Provision a **GPU VM** (A10G / T4 / 3090) for the Celery GPU worker.
2. Provision a **CPU VM** for the API + Celery CPU worker + Next.js.
3. Point DNS `fitfusion.app → nginx`.
4. Add TLS certs to `nginx/ssl/` (Let's Encrypt / Certbot).
5. Set all env vars via Docker secrets or a secret manager.
6. Run `docker compose up -d --build`.
7. Scale GPU workers: `docker compose scale worker-gpu=N`.

---

## License

MIT © FitFusion 2026
