# ============================================================
# Stage 1 : Build avec Maven
# ============================================================
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Copier les fichiers Maven en premier pour profiter du cache des dépendances
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .

# Télécharger les dépendances (mis en cache si pom.xml inchangé)
RUN chmod +x ./mvnw && (./mvnw dependency:go-offline -B || true)

# Copier le code source
COPY src src

# Compiler et packager (sans les tests pour accélérer le build)
RUN ./mvnw package -DskipTests -B

# ============================================================
# Stage 2 : Image de production légère
# ============================================================
FROM eclipse-temurin:21-jre-alpine AS production

WORKDIR /app

# Copier uniquement le JAR compilé
COPY --from=builder /app/target/*.jar app.jar

# Exposer le port Spring Boot
EXPOSE 8080

# Lancement de l'application avec le profil docker
ENTRYPOINT ["java", "-Dspring.profiles.active=docker", "-jar", "app.jar"]
