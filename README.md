# 📦 User Event Processing Service

## 📌 Overview

The **User Event Processing Service** is an asynchronous, event-driven backend system built using **Node.js**, **RabbitMQ**, and **MySQL**.
It demonstrates reliable event ingestion, background processing, idempotency handling, and fault tolerance using a **Dead Letter Queue (DLQ)**.

The system exposes an API endpoint to accept user events, publishes them to RabbitMQ, processes them asynchronously via a consumer, and persists results in a MySQL database.

---

## 🛠️ Tech Stack

* **Node.js (Express)** – REST API
* **RabbitMQ** – Message broker (with DLQ)
* **MySQL** – Persistent storage
* **Docker & Docker Compose** – Container orchestration
* **AMQP (amqplib)** – Messaging client

---

## 🏗️ Architecture

```
Client
  |
  v
POST /api/events
  |
  v
RabbitMQ Exchange
  |
  v
Main Queue  --->  Consumer  --->  MySQL
                      |
                      v
                Dead Letter Queue (on failure)
```

---

## 📂 Project Structure

```
user-event-processing-service/
│
├── src/
│   ├── app.js
│   ├── server.js
│   ├── consumer/
│   │   └── eventConsumer.js
│   ├── services/
│   │   └── eventPublisher.js
│   ├── db/
│   │   └── mysql.js
│   └── routes/
│       └── eventRoutes.js
│
├── docker/
│   ├── Dockerfile
│   └── mysql_init/
│       └── schema.sql
│
├── docker-compose.yml
├── .env.example
├── package.json
├── screenshots/
└── README.md
```

---

## 🔌 API Documentation

### **POST `/api/events`**

Accepts a user event and queues it for asynchronous processing.

#### ✅ Request Body

```json
{
  "eventId": "550e8400-e29b-41d4-a716-446655440111",
  "eventType": "user_registered",
  "timestamp": "2026-01-19T10:00:00Z",
  "payload": {
    "email": "user@test.com"
  }
}
```

#### ✅ Success Response

* **Status:** `202 Accepted`

```json
{
  "message": "Event accepted for processing"
}
```

#### ❌ Validation Errors

* Invalid UUID
* Missing or empty payload
* Missing required fields

---

## 🔁 Event Processing Flow

1. API validates the request
2. Event is published to RabbitMQ exchange
3. Consumer reads from the queue
4. Idempotency check prevents duplicate processing
5. Event is stored in MySQL
6. Message is acknowledged only after successful database insertion

---

## 🧠 Idempotency Handling

* Each event uses `eventId` as a unique identifier
* The consumer checks if the event was already processed
* Duplicate events are **acknowledged and skipped**
* Prevents duplicate database writes and ensures safe retries

---

## ☠️ Dead Letter Queue (DLQ)

### Configuration

* **Dead Letter Exchange:** `user_events_dlx`
* **Dead Letter Queue:** `user_events_dlq`
* **Routing key:** `dead.user.event`

### Behavior

* Messages are **negatively acknowledged (`nack`)** on consumer failure
* Failed messages are routed automatically to the DLQ
* Ensures fault tolerance and observability for failed events

### Note on DLQ Messages

Strict API validation and idempotency checks prevent most malformed or duplicate
events from reaching the consumer error path. As a result, DLQ messages are rare
during normal operation, which is expected behavior in a robust,
production-grade system.

DLQ configuration, bindings, and error-handling logic were verified using the
RabbitMQ Management UI.

---

## 🗄️ Database Schema

```sql
CREATE TABLE processed_events (
  id VARCHAR(255) PRIMARY KEY,
  event_type VARCHAR(255) NOT NULL,
  payload JSON NOT NULL,
  processing_status VARCHAR(50) NOT NULL,
  processed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🐳 Running the Project (Docker)

### 1️⃣ Prerequisites

* Docker
* Docker Compose

---

### 2️⃣ Setup Environment Variables

Create `.env` from the example file:

```bash
cp .env.example .env
```

---

### 3️⃣ Start Services

```bash
docker-compose up --build -d
```

---

### 4️⃣ Verify Health

```bash
curl http://localhost:8081/health
```

Expected response:

```json
{"status":"OK"}
```

---

## 🖥️ RabbitMQ Management UI

* **URL:** `http://localhost:15672`
* **Username:** `guest`
* **Password:** `guest`

Used to verify:

* Exchanges
* Queues
* Dead Letter Queue configuration

---

## 🧪 Verification Steps

* API validation rejects invalid input
* Valid events are processed asynchronously
* Processed events are stored in MySQL
* Duplicate events are skipped via idempotency logic
* DLQ configuration verified in RabbitMQ UI
* All services run successfully via Docker Compose

---

## 📸 Screenshots

The following screenshots are included in the `screenshots/` folder to verify
the correct functioning of the system:

### 🗄️ MySQL – Processed Events

* Shows successfully processed events stored in the `processed_events` table
* Confirms that the consumer processed messages and persisted data correctly

### ☠️ RabbitMQ – Dead Letter Queue (DLQ)

* Shows the `user_events_dlq` queue configuration
* Confirms DLQ existence, durability, and correct bindings
* Message count may be zero due to strict API validation and idempotent consumer
  logic, which prevents malformed or duplicate events from reaching the error path

---

## ✅ Key Features Implemented

* Asynchronous event-driven architecture
* Durable messaging with RabbitMQ
* Idempotent consumer logic
* Dead Letter Queue configuration
* Health check endpoint
* Fully Dockerized setup

---

## 📌 Conclusion

This project demonstrates a production-style event-driven architecture with
reliable asynchronous processing, strong validation, idempotency, and fault
tolerance. It follows best practices for distributed systems and containerized
backend services.

---