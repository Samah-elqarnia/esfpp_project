# ============================================================
# Stage 1 : Build avec Node.js
# ============================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Copier package.json en premier pour le cache des dépendances
COPY package.json package-lock.json ./

# Installer les dépendances
RUN npm ci

# Copier le code source
COPY . .

# Build de production Vite
RUN npm run build

# ============================================================
# Stage 2 : Serveur Nginx de production
# ============================================================
FROM nginx:1.27-alpine AS production

# Supprimer la config Nginx par défaut
RUN rm /etc/nginx/conf.d/default.conf

# Copier notre config Nginx personnalisée
COPY nginx.conf /etc/nginx/conf.d/app.conf

# Copier les fichiers buildés depuis le stage builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
