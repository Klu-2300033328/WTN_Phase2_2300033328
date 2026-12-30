# Day 12 — Event-Driven Microservices using Apache Kafka

## Workflow
`Student Registration (student-service)` → `StudentEventProducer` → **`student-events` topic** → `StudentEventConsumer` → **`marks-service` notifications DB**

## Setup & Commands (using `../Capstone-Project/database/docker-compose.yml`)
```bash
# Start Kafka & Zookeeper
docker compose -f ../Capstone-Project/database/docker-compose.yml up -d

# Create topic student-events
docker exec -it kafka kafka-topics --create --topic student-events --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1

# Run services with Kafka enabled
mvn -f ../Capstone-Project/student-service/pom.xml spring-boot:run -Dspring-boot.run.arguments="--app.kafka.enabled=true"
mvn -f ../Capstone-Project/marks-service/pom.xml spring-boot:run -Dspring-boot.run.arguments="--app.kafka.enabled=true --spring.kafka.listener.auto-startup=true"
```
View received events at `GET http://localhost:8083/api/marks/notifications`.
