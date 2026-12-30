# Running BookNest Microservices on Windows

## Prerequisites
- **JDK 21+** (detected: JDK `25.0.4.1`)
- **Apache Maven 3.9+** (detected: `3.10.3`)
- **MySQL 8.0+** running on `localhost:3306` (detected: running)
- **Node.js 18+** (`npm.cmd` in PowerShell if execution policy blocks `npm.ps1`)
- *(Optional)* **Docker Desktop** if you want to run Apache Kafka locally (`docker-compose.kafka.yml`)

---

## Step 1: Apply Non-Destructive Database Migrations
Run these SQL files in order against your existing `booknest` database (they never drop or delete existing data):

```powershell
mysql -u root -p booknest < "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\database\V1__baseline_existing_schema.sql"
mysql -u root -p booknest < "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\database\V2__add_categories_fines_reservations.sql"
mysql -u root -p booknest < "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\database\V3__seed_missing_categories.sql"
```

*(Alternatively execute each script in MySQL Workbench.)*

---

## Step 2: Set Required Environment Variables
Do **not** hardcode credentials or secrets in source files. Set them in your PowerShell session:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/booknest"
$env:DB_USER = "root"
$env:DB_PASSWORD = "<YOUR_MYSQL_PASSWORD>"
# Must be at least 32 characters long and identical across all services
$env:JWT_SECRET = "<GENERATE_A_32+_CHAR_RANDOM_SECRET>"
$env:KAFKA_ENABLED = "false"   # Set "true" only if Kafka is running on localhost:9092
```

---

## Step 3: *(Optional)* Start Apache Kafka
If Docker is installed:

```powershell
docker compose -f "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\docker-compose.kafka.yml" up -d
$env:KAFKA_ENABLED = "true"
```

---

## Step 4: Start All Services in Order
Wait until Eureka (`http://localhost:8761`) is UP before starting the domain services and gateway.
You can either run each in its own PowerShell terminal or use `backend\start-all-windows.ps1`:

```powershell
# 1. Eureka Server (:8761)
mvn -f backend/eureka-server/pom.xml spring-boot:run

# 2. Domain Microservices (separate terminals)
mvn -f backend/auth-service/pom.xml spring-boot:run         # :8081
mvn -f backend/user-service/pom.xml spring-boot:run         # :8082
mvn -f backend/book-service/pom.xml spring-boot:run         # :8083
mvn -f backend/issue-service/pom.xml spring-boot:run        # :8084
mvn -f backend/fine-service/pom.xml spring-boot:run         # :8085
mvn -f backend/reservation-service/pom.xml spring-boot:run  # :8086

# 3. API Gateway (:8080)
mvn -f backend/api-gateway/pom.xml spring-boot:run
```

Or launch all 8 in separate windows using the helper script (after setting env vars above):
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\backend\start-all-windows.ps1"
```

---

## Step 5: Run the React Frontend
```powershell
cd "c:\Users\Khaja Shareef\OneDrive\Desktop\Wipro cp\frontend\booknest"
npm.cmd run dev
```
Open `http://localhost:5173`. Vite proxies `/api/**` to `http://localhost:8080` (API Gateway).

---

## Useful Health & Discovery URLs
- Eureka Dashboard: `http://localhost:8761`
- API Gateway Health: `http://localhost:8080/actuator/health`
- Service Swagger UIs: ports `8081`–`8086` at `/swagger-ui.html`
- Original preserved monolith (do NOT run simultaneously with API Gateway on port `8080`): `backend/pom.xml`

## Running Unit Tests
```powershell
foreach ($s in 'auth-service','user-service','book-service','issue-service','fine-service','reservation-service') {
  mvn -f "backend\$s\pom.xml" test
}
```

## Notes
- Existing tokens minted by the old monolith lack the `role` claim used by stateless microservices; sign out and sign back in once after switching from monolith to microservices.
- Passwords and JWT secrets are read strictly from environment variables.
