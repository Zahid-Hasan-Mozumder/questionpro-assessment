# 🛒 Grocery Management System

A full-stack grocery management application featuring a dedicated **User Client** for shopping and an **Admin Portal** for inventory management. Built with performance, scalability, and modern design in mind.

---

## 🚀 Quick Start

Follow these steps to get the entire ecosystem up and running locally using Docker.

### 1. Clone the Repository
```bash
git clone https://github.com/Zahid-Hasan-Mozumder/questionpro-assessment.git
cd questionpro-assessment
```

### 2. Configure Environment Variables
Copy the example environment file to create your local configuration:
```bash
cp .env.example .env
```
Change only the variables marked as `xxxx` (For less configuration).

### 3. Launch with Docker
Ensure you have Docker and Docker Compose installed.
```bash
# Build the images
docker compose build

# Start the containers in detached mode
docker compose up -d
```

---

## 🌐 Access Points

Once the containers are running, you can access the different modules at the following URLs:

| Module | URL | Description |
| :--- | :--- | :--- |
| **User Interface** | [http://localhost:3000](http://localhost:3000) | Frontend for customers to browse and shop. |
| **Admin Portal** | [http://localhost:3001](http://localhost:3001) | Management dashboard for inventory and orders. |
| **API Documentation** | [http://localhost:5000/api/docs](http://localhost:5000/api/docs) | Interactive Swagger UI for backend APIs. |

---

## 🔐 Demo Credentials

Use these pre-seeded accounts to explore the application:

### 👤 Customer Account
- **Email:** `user@grocery.com`
- **Password:** `userpassword123`

### 🔑 Admin Account
- **Email:** `admin@grocery.com`
- **Password:** `adminpassword123`

---

## 🛠️ Tech Stack

- **Backend:** NestJS, Prisma ORM, PostgreSQL
- **Frontend:** Next.js (User & Admin clients)
- **Styling:** Vanilla CSS / Modern UI Patterns
- **DevOps:** Docker, Docker Compose
- **API Docs:** Swagger/OpenAPI

---

## 📁 Project Structure

- `/backend` - NestJS API and Database configuration.
- `/user-client` - Next.js application for customers.
- `/admin-client` - Next.js application for administrators.
- `docker-compose.yml` - Orchestration for all services.

---

> [!TIP]
> The database is automatically migrated and seeded with initial data upon the first run of the backend container.
