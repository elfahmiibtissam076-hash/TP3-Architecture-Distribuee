const express = require('express');
const { connectMongo } = require('./services/mongodb');
const { connectRabbitMQ } = require('./services/rabbitmq');
const commandesRoutes = require('./routes/commandes');

const app = express();
const PORT = process.env.PORT || 3001;
const INSTANCE = process.env.INSTANCE || 'Instance-?';

app.use(express.json());

// Définition des routes [cite: 269-270]
app.use('/commandes', commandesRoutes);

// Route de santé pour Nginx [cite: 271-272]
app.get('/health', (req, res) => {
    res.json({ status: 'OK', instance: INSTANCE });
}); 

// Démarrage des connexions et du serveur [cite: 275-276]
async function start() {
    await connectMongo(); // Connexion DB [cite: 277]
    await connectRabbitMQ(); // Connexion Bus [cite: 278]
    app.listen(PORT, () => {
        console.log(`${INSTANCE} lancée sur le port ${PORT}`);
    }); 
}

start(); 