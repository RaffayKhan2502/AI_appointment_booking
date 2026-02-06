# AI Appointment Booking Chatbot

## Overview
This is a simplified end-to-end AI chatbot for appointment booking. The system consists of:
1.  **Frontend**: Next.js (React) application for the chat interface.
2.  **Backend**: Node.js/Express API for authentication, chat management, and appointment logic.
3.  **AI Service**: Python/FastAPI microservice using LangChain (Mocked) to process natural language.
4.  **Database**: PostgreSQL for storing users, appointments, and chat logs.

## key Design Decisions & Tradeoffs
1.  **Microservices Architecture**: Separated the Node.js backend (business logic) from the Python AI service (LLM logic).
    *   *Tradeoff*: Adds complexity in deployment (two services) but allows each component to use the best tool for the job (Node for I/O, Python for AI).
2.  **Mocked LLM**:
    *   *Decision*: Used a rule-based "Mock LLM" in LangChain instead of a real API key to meet the "No Key" requirement using free resources.
    *   *Limitation*: Conversation flow is rigid (rule-based) compared to a real LLM.
3.  **Authentication**:
    *   *Decision*: Standard JWT-based auth.
    *   *Tradeoff*: Stateless and scalable, though requires careful token management on the frontend.
4.  **Database**:
    *   *Decision*: Relational DB (Postgres) for structured appointment data.
    *   *Tradeoff*: Rigid schema compared to NoSQL, but better for transactional integrity of bookings.

## Setup Instructions

### Prerequisites
- Docker & Docker Compose
- Node.js (v18+)
- Python (v3.10+)

### 1. Database (PostgreSQL)
Start the database using Docker Compose:
```bash
docker-compose up -d
```
This will also initialize the schema from `database/schema.sql`.

### 2. Backend (Node.js)
```bash
cd backend
npm install
npm start
```
Runs on `http://localhost:3000`.

### 3. AI Service (Python)
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```
Runs on `http://localhost:8000`.

### 4. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:3001` (or 3000 if backend port is different, ensure ports don't conflict. By default Next.js tries 3000, so you might need to set PORT=3001).

## Architecture

`User` <-> `Frontend (Next.js)` <-> `Backend API (Express)` <-> `PostgreSQL`
                                        ^
                                        | (HTTP)
                                        v
                                  `AI Service (Python)`
