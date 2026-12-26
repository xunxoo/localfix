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

# 힙은 컨테이너 메모리(docker-compose.prod.yml의 mem_limit)의 절반까지. 나머지는 클래스, 스레드 등이 쓴다
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=50 -XX:+UseSerialGC"

ENTRYPOINT ["java", "-jar", "app.jar"]
