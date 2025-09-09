#빌드 스테이지
FROM jdk17 AS builder
WORKDIR /app
COPY . .
RUN gradle clean bootJar --no-daemon

#실행 스테이지
FROM openjdk:17-ea-11-jdk-slim
WORKDIR /app
COPY --from=builder /app/build/libs/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
