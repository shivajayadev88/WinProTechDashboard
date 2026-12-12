# WinProTech Account Processing — Setup & Run Guide

## Architecture

| Component         | Port  | Directory              |
|-------------------|-------|------------------------|
| React (Vite)      | 5173  | `frontend/`            |
| Auth backend      | 8080  | `backend/`             |
| Account backend   | **8081** | `account-backend/`  |
| MySQL             | 3306  | (local installation)   |

---

## Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 18+
- MySQL 8.0+
- MySQL Workbench (optional but recommended)

---

## Step 1 — Start MySQL

Open **Services** (Win+R → `services.msc`) and verify **MySQL80** is running.
Or in PowerShell (run as Administrator):
```powershell
Start-Service -Name MySQL80
```

---

## Step 2 — Verify accountprocessingdb exists

Open MySQL Workbench or run:
```sql
SHOW DATABASES;
```
You should see `accountprocessingdb`. If not, create it:
```sql
CREATE DATABASE accountprocessingdb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

---

## Step 3 — Check the client_trading_companies table

```sql
USE accountprocessingdb;
SHOW TABLES;
DESCRIBE client_trading_companies;
SELECT * FROM client_trading_companies LIMIT 20;
```

⚠️ **If your column names differ** from `client_name` / `trading_company`, edit:
```
account-backend/src/main/java/com/winprotech/accountprocessing/entity/ClientTradingCompany.java
```
Change the `@Column(name = "...")` annotations to match the actual column names.
The **SchemaInspector** bean logs the exact columns on every startup — check the console.

---

## Step 4 — Configure the database password

**Option A — Environment variable (recommended)**

In PowerShell (set for the current session):
```powershell
$env:DB_PASSWORD = "your_mysql_root_password"
```

To persist permanently (user level):
```powershell
[System.Environment]::SetEnvironmentVariable("DB_PASSWORD","your_password","User")
```

**Option B — Local override file (never commit this)**

Create `account-backend/src/main/resources/application-local.properties`:
```properties
spring.datasource.password=your_mysql_root_password
```
Then start Spring Boot with: `mvn spring-boot:run -Dspring-boot.run.profiles=local`

> ⚠️ The default `application.properties` already contains `spring.datasource.password=${DB_PASSWORD:root}`.
> If your password is literally `root`, it will work without any change.

---

## Step 5 — Apply Flyway migrations (automatic on startup)

Flyway runs automatically when Spring Boot starts. It will:
- Create `user_roles` table and seed 11 roles (V1)
- Create `user` table (V2)
- **Never touch** `client_trading_companies`

To check migration status after startup:
```sql
USE accountprocessingdb;
SELECT * FROM flyway_schema_history;
SHOW TABLES;
```

---

## Step 6 — Start the Account Processing backend

```powershell
cd "e:\WinProTech Dashboard\account-backend"
mvn spring-boot:run
```

Or with explicit env vars:
```powershell
$env:DB_PASSWORD="your_password"; mvn spring-boot:run
```

Backend starts at **http://localhost:8081**

Verify: http://localhost:8081/api/auth/health

---

## Step 7 — Start the React frontend

```powershell
cd "e:\WinProTech Dashboard\frontend"
npm install      # first time only
npm run dev
```

Open **http://localhost:5173**

---

## Step 8 — Test the endpoints

```
# Health check (no auth needed)
GET  http://localhost:8081/api/auth/health

# Login
POST http://localhost:8081/api/auth/login
Body: { "username": "your_username", "password": "your_password" }

# Get all clients (auth required)
GET  http://localhost:8081/api/clients

# Get trading companies for a client (auth required)
GET  http://localhost:8081/api/clients/ClientNameHere/trading-companies

# Get all roles (auth required)
GET  http://localhost:8081/api/roles

# List all users (auth required)
GET  http://localhost:8081/api/users

# Create user (auth required)
POST http://localhost:8081/api/users
Body: {
  "username": "john.doe",
  "email": "john@winpro.com",
  "password": "SecurePass1!",
  "clientName": "ClientName",
  "tradingCompany": "TradingCompanyName",
  "role": "Accountant",
  "userStatus": "Active"
}

# Change user status (auth required)
PATCH http://localhost:8081/api/users/{id}/status
Body: { "userStatus": "Inactive" }
```

---

## Troubleshooting

### MySQL authentication error (`Access denied for user 'root'`)
- Verify your root password in MySQL Workbench
- Set `DB_PASSWORD` environment variable to the correct password
- Do not leave a space between `-p` and the password in CLI calls

### CORS error in browser
- Confirm frontend is on port 5173
- Check `app.cors.allowed-origins` in `application.properties`
- Restart the backend after any properties change

### `client_trading_companies` column mapping error
- Check the startup log — `SchemaInspector` prints the actual columns
- Update `ClientTradingCompany.java` `@Column(name=...)` annotations to match
- Rebuild: `mvn spring-boot:run`

### Port already in use (8081)
```powershell
netstat -ano | findstr :8081
taskkill /PID <pid> /F
```

### Flyway validation error
If you modified a migration script after it already ran:
```sql
DELETE FROM flyway_schema_history WHERE version IN ('1','2');
```
Then restart the backend. Only do this in development.

### Frontend `npm run dev` fails
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
cd "e:\WinProTech Dashboard\frontend"
npm install
npm run dev
```

---

## Security Notes

- Passwords hashed with **BCrypt strength 12** — never stored plain text
- Session cookie: `WINPROTECH_AP_SESSION`, HTTP-only, 30 min timeout
- `client_trading_companies` is **read-only** — no writes from this application
- Never commit `DB_PASSWORD` to Git — use `.env` or environment variables only
- Before production: create a dedicated MySQL user with only SELECT/INSERT/UPDATE/DELETE on `accountprocessingdb`

---

## User Status Values

| Status    | Meaning                              |
|-----------|--------------------------------------|
| Active    | User can log in                      |
| Inactive  | Login disabled                       |
| On-Hold   | Account locked (temporary hold)      |

## Available Roles (from user_roles table)

1. Junior Accountant
2. Accountant
3. Senior Accountant
4. Assistant Management Accountant
5. Management Accountant
6. Team Lead / SME
7. Assistant AP Manager
8. AP Manager
9. Assistant Project Lead
10. Project Lead
11. Admin
