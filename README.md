# Scalable Job Importer with Queue Processing & History Tracking

A full-stack application that imports job listings from external XML/RSS feeds, processes them asynchronously using a queue system, and provides a real-time dashboard for monitoring import history.

## ✨ Features

- **Multi-Source Job Fetching**: Imports jobs from 9 different RSS feeds (Jobicy & HigherEdJobs)
- **Automated Hourly Imports**: Cron scheduler automatically fetches jobs every hour
- **Background Queue Processing**: Redis-backed BullMQ queue for async job processing
- **Smart Retry Logic**: Exponential backoff for failed jobs (configurable)
- **Rate Limiting**: Configurable concurrency and rate limits to prevent API/DB overload
- **Duplicate Prevention**: Intelligent upsert logic updates existing jobs or creates new ones
- **Real-time History Tracking**: Next.js dashboard with polling for live status updates
- **Detailed Import Logs**: Track total fetched, new, updated, and failed jobs per import
- **Scalable Architecture**: Decoupled API server and worker processes for independent scaling

---

## 🛠️ Tech Stack

### Frontend (Client)
- **Framework**: Next.js 14 (React, App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript

### Backend (Server)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Queue**: BullMQ with Redis
- **Scheduler**: node-cron
- **XML Parsing**: fast-xml-parser
- **Language**: TypeScript

---

## 📂 Project Structure

```
job-import/
├── client/              # Next.js Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── layout.tsx         # Root layout
│   │   │   └── import/
│   │   │       └── page.tsx       # Import form
│   │   ├── components/            # React components
│   │   ├── constants.ts           # Job feed URLs
│   │   └── types.ts               # TypeScript types
│   └── package.json
├── server/              # Node.js Backend
│   ├── src/
│   │   ├── index.ts               # API server entry
│   │   ├── worker.ts              # Worker process entry
│   │   ├── scheduler.ts           # Cron scheduler
│   │   ├── constants.ts           # Configuration
│   │   ├── config/                # DB & Redis config
│   │   ├── controllers/           # Route handlers
│   │   ├── models/                # Mongoose schemas
│   │   ├── routes/                # Express routes
│   │   ├── services/              # Business logic
│   │   ├── queues/                # BullMQ queue
│   │   └── workers/               # Queue processor
│   ├── .env.example               # Environment variables template
│   └── package.json
├── docs/
│   └── architecture.md            # System design documentation
├── docker-compose.yml             # MongoDB & Redis containers
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** or **yarn**
- **Docker** & Docker Compose ([Download](https://www.docker.com/))

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd job-import
```

### 2. Setup Backend

```bash
cd server
```

#### Create Environment File

```bash
cp .env.example .env
```

#### Configure `.env`

Open `.env` and verify/update these values:

```env
PORT=4000

# MongoDB (Docker setup)
MONGO_URI=mongodb://root:example@localhost:27017/job-importer?authSource=admin

# Redis (Docker setup)
REDIS_HOST=localhost
REDIS_PORT=6379

# Queue Configuration
QUEUE_CONCURRENCY=5
QUEUE_MAX_RATE=100
QUEUE_RATE_DURATION=1000

# Retry Configuration
MAX_JOB_RETRIES=3
RETRY_BACKOFF_DELAY=5000
```

#### Install Dependencies

```bash
npm install
```

### 3. Setup Frontend

```bash
cd ../client
npm install
```

### 4. Start Infrastructure (MongoDB & Redis)

From the **project root**, start Docker containers:

```bash
docker-compose up -d
```

Verify containers are running:

```bash
docker ps
```

You should see:
- `mongodb` on port 27017
- `redis` on port 6379

### 5. Run the Application

#### Start Backend (API Server & Worker)

In the `server/` directory:

```bash
npm run dev
```

This starts:
- **API Server** on `http://localhost:4000`
- **Worker Process** listening for queue jobs
- **Cron Scheduler** (runs imports at the top of every hour)

#### Start Frontend

In the `client/` directory (new terminal):

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

---

## ✅ Usage

### Access the Dashboard

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Trigger Manual Import

1. Click **"Request New Import"** button
2. Select a job source from the list
3. Click **"Start Import"**
4. Watch the dashboard update in real-time as jobs process

### Automated Imports

The system automatically imports from **all 9 configured feeds** at the start of every hour (`:00` minutes).

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/imports` | Trigger new import (optional: `{ "url": "..." }`) |
| `GET` | `/api/imports` | Get import history (sorted by recent) |

---

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | API server port |
| `MONGO_URI` | - | MongoDB connection string (required) |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `QUEUE_CONCURRENCY` | `5` | Max concurrent job processing |
| `QUEUE_MAX_RATE` | `100` | Max jobs per duration |
| `QUEUE_RATE_DURATION` | `1000` | Rate limit window (ms) |
| `MAX_JOB_RETRIES` | `3` | Retry attempts for failed jobs |
| `RETRY_BACKOFF_DELAY` | `5000` | Initial retry delay (ms) |

### Job Sources

Configure job feed URLs in:
- **Server**: `server/src/constants.ts`
- **Client**: `client/src/constants.ts`

---

## 🧪 Testing

### Test Manual Import

```bash
curl -X POST http://localhost:4000/api/imports \
  -H "Content-Type: application/json" \
  -d '{"url":"https://jobicy.com/?feed=job_feed"}'
```

### Check Import History

```bash
curl http://localhost:4000/api/imports
```

### Verify Queue (Redis CLI)

```bash
docker exec -it redis redis-cli
KEYS *
LLEN bull:job-processing:*
```

---

## 🐳 Deployment

### Option 1: Docker Deployment

Build production images:

```bash
# Backend
cd server
docker build -t job-importer-server .

# Frontend
cd ../client
docker build -t job-importer-client .
```

### Option 2: Cloud Deployment

**Recommended Stack**:
- Frontend: Vercel / Netlify
- Backend: Render / Railway / Fly.io
- Database: MongoDB Atlas
- Queue: Redis Cloud / Upstash

Update `.env` with cloud service URLs.

---

## 📊 System Architecture

See [docs/architecture.md](docs/architecture.md) for detailed system design, technology decisions, and scalability considerations.

**Key Design Decisions**:
1. **Decoupled Architecture**: Separate API and worker processes for independent scaling
2. **Queue-Based Processing**: Non-blocking API with background job processing
3. **Retry Logic**: Exponential backoff for transient failures
4. **Upsert Strategy**: MongoDB's `findOneAndUpdate` for efficient duplicate handling
5. **Rate Limiting**: Prevent overwhelming external APIs and databases

---

## 📝 Assumptions & Design Choices

### Assumptions

1. **Job ID Uniqueness**: Uses `guid` or `link` from RSS feed as unique identifier
2. **XML Format**: Assumes standard RSS 2.0 or Atom feed structure
3. **Cron Timing**: Hourly imports run at `:00` minutes (configurable in `scheduler.ts`)
4. **Network Reliability**: Implements 3 retry attempts with exponential backoff
5. **Feed Availability**: Some feeds may be temporarily unavailable; system continues with available ones

### Design Choices

1. **MongoDB**: Flexible schema for varying job data structures across sources
2. **BullMQ**: Production-ready queue with built-in retry and monitoring
3. **Separate Worker**: Allows scaling workers independently under heavy load
4. **Polling vs WebSockets**: Used polling for simplicity; WebSockets recommended for production
5. **TypeScript**: Type safety reduces runtime errors and improves maintainability

---

## 🛠️ Development

### Build for Production

```bash
# Backend
cd server
npm run build
npm start

# Frontend
cd client
npm run build
npm start
```

### View Logs

```bash
# Backend logs
cd server
npm run dev:server  # API only
npm run dev:worker  # Worker only

# Docker logs
docker-compose logs -f mongodb
docker-compose logs -f redis
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed

- Verify Docker is running: `docker ps`
- Check connection string in `.env`
- Ensure port 27017 is not in use

### Redis Connection Failed

- Check Redis container: `docker logs redis`
- Verify `REDIS_HOST` and `REDIS_PORT` in `.env`
- Test connection: `docker exec -it redis redis-cli PING`

### Jobs Not Processing

- Check worker is running: Look for "Worker is ready" in logs
- Verify queue: `docker exec -it redis redis-cli KEYS bull:*`
- Check import logs in MongoDB for error details

### Frontend Not Loading

- Verify backend is running on port 4000
- Check browser console for CORS errors
- Ensure correct `API_URL` in frontend components

---

## 📄 License

This project is created for assessment purposes.

---

## 👨‍💻 Author

Developed as part of a technical assessment demonstrating:
- System design thinking
- Full-stack development skills
- Queue-based architecture
- Scalable code structure
- Documentation best practices

---

## 🙏 Acknowledgments

- Job feeds provided by [Jobicy](https://jobicy.com/) and [HigherEdJobs](https://www.higheredjobs.com/)
- Built with modern open-source technologies