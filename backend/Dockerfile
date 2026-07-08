# ---- Build stage ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

# 의존성만 먼저 받아 별도 레이어로 캐싱 — src만 바뀌는 반복 빌드에서 매번 다시 받지 않게 함
COPY gradlew build.gradle settings.gradle ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies > /dev/null 2>&1 || true

COPY src ./src
RUN ./gradlew --no-daemon bootJar -x test

# ---- Run stage ----
FROM eclipse-temurin:21-jre-alpine AS run
WORKDIR /app

RUN addgroup -S localfix && adduser -S localfix -G localfix

COPY --from=build /app/build/libs/*.jar app.jar
RUN chown -R localfix:localfix /app

USER localfix

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
