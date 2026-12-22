# ===== ÉTAPE 1 : Build Angular =====
FROM node:20-alpine AS builder

WORKDIR /app

# Copier package.json et installer les dépendances
COPY package*.json ./
RUN npm ci

# Copier le code source et builder
COPY . .
RUN npm run build -- --configuration=production

# ===== ÉTAPE 2 : Servir avec Nginx =====
FROM nginx:alpine

# Copier le build Angular
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Copier la config Nginx
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]