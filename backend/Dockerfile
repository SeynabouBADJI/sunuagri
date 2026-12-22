# ===== ÉTAPE 1 : Build =====
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app

# Copier le wrapper Maven et le pom.xml
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .

# Rendre le wrapper exécutable et télécharger les dépendances
RUN chmod +x mvnw && ./mvnw dependency:go-offline -DskipTests

# Copier le code source et compiler
COPY src ./src
RUN ./mvnw package -DskipTests

# ===== ÉTAPE 2 : Runtime =====
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copier le JAR compilé depuis l'étape de build
COPY --from=builder /app/target/*.jar app.jar

# Exposer le port
EXPOSE 8080

# Lancer l'application
ENTRYPOINT ["java", "-jar", "app.jar"]