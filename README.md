# RideResolve AI

![CI](https://github.com/shalini058/RideResolve-AI/actions/workflows/ci.yml/badge.svg)

An intelligent ride dispute resolution and refund management platform designed to simplify customer dispute investigation, payment verification and refund decisions.

The idea behind this project was to explore how ride-hailing platforms can handle payment-related disputes efficiently while maintaining data consistency, system reliability and human control over refund decisions.

## Problem Statement

Consider a situation where a customer books a cab and the payment gets deducted twice, or the driver cancels the ride but the customer still gets charged.

Manually investigating every transaction can be time-consuming. RideResolve AI brings ride details, payment history, dispute investigation and refund recommendations into a single platform.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy |
| Caching | Redis |
| AI Integration | OpenAI API |
| Visualization | Recharts |
| Testing | Pytest, FastAPI TestClient |
| DevOps | Docker, Docker Compose, Nginx |
| CI | GitHub Actions |

## Key Features

- Centralized dispute management dashboard.
- Ride history and payment investigation.
- Duplicate payment and incorrect fare detection.
- Automated refund calculation using business rules.
- AI-assisted dispute analysis with a rule-based fallback.
- Human-in-the-loop refund approval.
- Concurrent refund request handling.
- Dispute tracking, search and filtering.
- Analytics, audit logs and system health monitoring.

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Nginx Reverse Proxy]
    B --> C[FastAPI REST APIs]
    C --> D[Service Layer]
    D --> E[Repository Layer]
    E --> F[(PostgreSQL)]
    D --> G[(Redis Cache)]
    D --> H[AI Analysis Service]
    H --> I[OpenAI API]
    H --> J[Rule-Based Fallback]
```

## Application Workflow

```mermaid
flowchart TD
    A[Customer Dispute] --> B[Ride Investigation]
    B --> C[Payment Verification]
    C --> D[Refund Calculation]
    D --> E[AI-Assisted Analysis]
    E --> F[Human Review]
    F --> G{Refund Decision}
    G -->|Approved| H[Record Refund]
    G -->|Rejected| I[Record Rejection]
    G -->|Manual Review| J[Further Investigation]
    H --> K[Audit Logs]
    I --> K
    J --> K
```

## Engineering Challenges

### Race Condition and Duplicate Refund Prevention

One of the interesting scenarios I worked on was handling two simultaneous refund approval requests for the same ride.

If both requests check the refund status at the same time, there is a possibility of duplicate refunds.

To handle this scenario, I implemented:

- Database transactions.
- Row-level locking.
- PostgreSQL partial unique indexes.
- Concurrent request testing.

This ensures that only one approved refund can be recorded against a ride, even when multiple approval requests are processed simultaneously.

### Redis Caching

Repeated dispute investigations require fetching ride details and payment transactions from the database.

I implemented Redis caching with a 300-second TTL to reduce unnecessary database queries and improve repeated investigation performance.

### AI Integration and Fault Tolerance

The AI service is designed to analyze customer complaints, identify possible root causes and suggest appropriate actions.

To avoid complete dependency on an external AI provider, I implemented a rule-based fallback mechanism.

Refund amounts are calculated through deterministic backend business logic, while AI is used as an additional decision-support layer.

### Exception Handling and Data Validation

Centralized exception handling and Pydantic validation are used to manage invalid requests, missing records, conflicting refund decisions and unexpected application errors.

### Audit Tracking

Important actions such as dispute creation, status updates, analysis generation and refund decisions are recorded in audit logs for traceability.

## API Endpoints

| Method | Endpoint | Functionality |
|---|---|---|
| GET | `/api/v1/disputes` | Retrieve disputes |
| POST | `/api/v1/disputes` | Create a dispute |
| PATCH | `/api/v1/disputes/{id}` | Update dispute |
| GET | `/api/v1/rides` | Retrieve ride history |
| GET | `/api/v1/rides/{id}/investigation` | Investigate a ride |
| GET | `/api/v1/refunds/recommendation/{id}` | Calculate refund |
| POST | `/api/v1/refunds/{id}/decision` | Record refund decision |
| POST | `/api/v1/ai/analyze/{id}` | Generate dispute analysis |
| GET | `/api/v1/audit` | Retrieve audit logs |
| GET | `/api/v1/health` | Check system health |

## Testing

The application includes 73 automated backend tests covering business logic, REST APIs, database integration and concurrent operations.

| Test Suite | Tests |
|---|---:|
| Refund Service | 21 |
| Investigation Service | 15 |
| AI Service | 12 |
| REST API | 18 |
| PostgreSQL Integration | 7 |
| **Total** | **73** |

**Test Results: 73/73 passed.**

Testing scenarios include duplicate payments, concurrent refund approvals, invalid requests, AI provider failures, Redis caching and database persistence.

## Project Structure

```text
RideResolve-AI/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker
- Docker Compose

### Clone the repository

```bash
git clone https://github.com/shalini058/RideResolve-AI.git
cd RideResolve-AI
```

### Environment Setup

Create `backend/.env` using the provided `.env.example` file.

Configure the OpenAI API key if available. The application supports rule-based analysis without an API key.

### Run the application

```bash
docker compose up -d --build
```

### Application URLs

| Service | URL |
|---|---|
| Dashboard | http://localhost:8081 |
| Health API | http://localhost:8081/api/v1/health |
| Disputes API | http://localhost:8081/api/v1/disputes |

### Stop the application

```bash
docker compose down
```

## Continuous Integration

GitHub Actions is configured to automatically perform the following operations on pushes and pull requests:

- Install backend and frontend dependencies.
- Initialize PostgreSQL and Redis test services.
- Execute automated backend tests.
- Perform TypeScript validation.
- Generate the frontend production build.

## AWS Cloud Deployment

RideResolve AI is deployed on an AWS EC2 instance running Ubuntu, using Docker Compose to orchestrate the frontend, backend, PostgreSQL and Redis services.

### Deployment Highlights

- Containerized React frontend served through Nginx.
- FastAPI backend with REST API integration.
- Persistent PostgreSQL storage and Redis caching.
- Automated container startup and health checks.
- Secure application access through SSH port forwarding.
- GitHub Actions CI for automated backend testing and frontend build validation.
- Successfully verified cloud frontend accessibility and backend service connectivity.

### Engineering Highlights

- Database-level duplicate refund protection.
- Concurrent refund approval testing.
- Structured exception handling and request validation.
- AI-assisted dispute investigation with rule-based fallback.
- Human-controlled simulated refund decisions.
- Audit logging for dispute and refund operations.
- 73 automated backend tests passed in the local testing environment.

### Current Limitations

The application uses simulated ride and payment data. Refunds do not initiate actual financial transactions. Cloud deployment currently operates in rule-based mode and is restricted to private SSH access. Authentication and live LLM validation remain future enhancements.


## Future Enhancements

- JWT authentication and role-based access control.
- Kafka-based event-driven architecture.
- Prometheus and Grafana monitoring.
- AWS EC2 deployment.
- Automated deployment pipeline.
- Database migrations using Alembic.
- Live AI integration validation.

## Project Scope

RideResolve AI is an independent engineering project using simulated ride and payment data. Refund decisions are simulated, and the application is designed for private development and demonstration environments