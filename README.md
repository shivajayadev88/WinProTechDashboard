# WinProTech Automation Dashboard

A full-stack, responsive, secure Login Web Application built with:

- **Frontend**: React 18 + Vite 5 (port 5173)
- **Backend**: Spring Boot 3.2.5 + Java 17 (port 8080)
- **Database**: MySQL 8 (schema: `winprotech_auth`)
- **Auth**: Session-based (HTTP-only cookie), BCrypt password hashing
- **Migrations**: Flyway

---

## Project Structure

```
WinProTech Dashboard/
├── backend/                    # Spring Boot Maven project
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/winprotech/auth/
│       │   │   ├── AuthBackendApplication.java
│       │   │   ├── config/SecurityConfig.java
│       │   │   ├── controller/AuthController.java
│       │   │   ├── dto/                        (LoginRequest, RegisterRequest, UserResponse, ApiResponse)
│       │   │   ├── entity/User.java
│       │   │   ├── exception/                  (GlobalExceptionHandler, DuplicateResourceException)
│       │   │   ├── repository/UserRepository.java
│       │   │   └── service/                    (AuthService, UserDetailsServiceImpl)
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/
│       │           ├── V1__create_users_table.sql
│       │           └── V2__add_login_attempts.sql
│       └── test/
└── frontend/                   # Vite + React project
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── api/                (axiosInstance.js, authApi.js)
        ├── components/         (Button, InputField, LoadingSpinner, AlertMessage, ProtectedRoute)
        ├── context/            (AuthContext.jsx)
        ├── pages/              (LoginPage, DashboardPage)
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## Prerequisites

| Tool             | Version     | Download                                          |
|------------------|-------------|---------------------------------------------------|
| Java JDK         | 17+         | https://adoptium.net                              |
| Apache Maven     | 3.9+        | https://maven.apache.org/download.cgi             |
| Node.js          | 18+         | https://nodejs.org                                |
| MySQL Server     | 8.0+        | https://dev.mysql.com/downloads/mysql/            |
| MySQL Workbench  | 8.0+        | https://dev.mysql.com/downloads/workbench/        |

---

## Setup Instructions

### 1. Database

Open MySQL Workbench (or any MySQL client) and run:

```sql
CREATE DATABASE IF NOT EXISTS winprotech_auth
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

> Flyway will create all tables automatically on first startup.

**If your MySQL root password is not `root`**, update it in:
```
backend/src/main/resources/application.properties
```
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### 2. Backend

```powershell
cd "e:\WinProTech Dashboard\backend"
mvn clean package -DskipTests
mvn spring-boot:run
```

The backend starts at **http://localhost:8080**

Verify: http://localhost:8080/api/auth/health

### 3. Frontend

```powershell
cd "e:\WinProTech Dashboard\frontend"
npm install
npm run dev
```

The frontend starts at **http://localhost:5173**

Open **http://localhost:5173** in your browser.

---

## Default Login Credentials

| Field    | Value              |
|----------|--------------------|
| Username | `admin`            |
| Password | `Admin@1234`       |

> The admin user is seeded by Flyway migration V1.
> Password is BCrypt-hashed — never stored in plain text.

---

## REST API Reference

| Method | Endpoint              | Auth Required | Description           |
|--------|-----------------------|---------------|-----------------------|
| POST   | `/api/auth/register`  | No            | Register new user     |
| POST   | `/api/auth/login`     | No            | Login                 |
| GET    | `/api/auth/me`        | Yes           | Get current user      |
| POST   | `/api/auth/logout`    | Yes           | Logout                |
| GET    | `/api/auth/health`    | No            | Health check          |

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "fullName": "Nagesh",
  "email": "nagesh@winpro.com",
  "username": "admin",
  "password": "Admin@1234"
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "Admin@1234"
}
```

### Response format

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "id": 1,
    "fullName": "Nagesh",
    "username": "admin",
    "email": "nagesh@winpro.com",
    "role": "ROLE_ADMIN",
    "enabled": true
  },
  "timestamp": "2026-10-29T10:00:00"
}
```

---

## Security Notes

- Passwords are hashed with **BCrypt (strength 12)**.
- Auth uses **HTTP-only session cookies** — not stored in localStorage.
- Login errors always return a generic message (no user enumeration).
- CORS is locked to `http://localhost:5173` and `http://localhost:3000`.
- All endpoints except `/login`, `/register`, and `/health` require authentication.

---

## Responsive Breakpoints

| Viewport | Behaviour                                   |
|----------|---------------------------------------------|
| 360px    | Full-width card, no border radius            |
| 390px    | Mobile — form panel only, logo at top        |
| 768px    | Tablet — split card, illustration visible    |
| 1024px   | Laptop — wider card, larger typography       |
| 1440px   | Desktop — max-width card centered            |

---

## Troubleshooting

**Backend won't start — DB connection refused**
- Ensure MySQL service is running.
- Check username/password in `application.properties`.

**Flyway error on startup**
- Ensure the `winprotech_auth` database exists.
- If you changed the schema manually, run: `TRUNCATE TABLE flyway_schema_history;`

**CORS errors in browser**
- Confirm the frontend is running on port 5173.
- Check `app.cors.allowed-origins` in `application.properties`.

**`npm install` fails**
- Ensure Node.js 18+ is installed: `node --version`

---

## License

WinProTech Internal Project. All rights reserved.
