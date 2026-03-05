# Utilisation de l'image Node.js légère [cite: 311]
FROM node:18-alpine

# Dossier de travail dans le conteneur [cite: 312]
WORKDIR /app

# Installation des dépendances [cite: 313-314]
COPY package*.json ./
RUN npm install

# Copie du reste du code source [cite: 315]
COPY . .

# Lancement de l'application [cite: 316]
CMD ["node", "server.js"]