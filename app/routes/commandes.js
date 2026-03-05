const express = require('express');
const router = express.Router();
const { Commande } = require('../services/mongodb');
const redis = require('../services/redis');
const { publierCommande } = require('../services/rabbitmq');

const INSTANCE = process.env.INSTANCE || 'Instance-?';
const TTL = 30; // Temps de vie du cache en secondes [cite: 201-202]

// POST /commandes : Créer une nouvelle commande [cite: 203-205]
router.post('/', async (req, res) => {
    try {
        const { produit, quantite, client } = req.body;
        
        // 1. Validation des champs [cite: 208-209]
        if (!produit || !quantite || !client) {
            return res.status(400).json({ erreur: 'Champs manquants' });
        }

        // 2. Sauvegarde dans MongoDB [cite: 213-214]
        const commande = new Commande({ produit, quantite, client });
        await commande.save();
        
        // 3. Invalidation du cache Redis [cite: 215-216]
        await redis.del('toutes_commandes');

        // 4. Publication d'un événement dans RabbitMQ [cite: 217-218]
        publierCommande({ id: commande._id, produit, client });

        res.status(201).json({
            message: 'Commande créée',
            commande,
            traitee_par: INSTANCE // Affiche quel serveur a répondu [cite: 219-222]
        });
    } catch (err) {
        res.status(500).json({ erreur: err.message });
    }
});

// GET /commandes : Lister avec Cache Redis [cite: 228-230]
router.get('/', async (req, res) => {
    try {
        // 1. Vérifier si les données sont dans le cache [cite: 232-233]
        const cached = await redis.get('toutes_commandes');
        if (cached) {
            return res.json({
                source: 'CACHE Redis',
                traitee_par: INSTANCE,
                commandes: JSON.parse(cached)
            }); 
        }

        // 2. Si non, récupérer depuis MongoDB [cite: 241-242]
        const commandes = await Commande.find().sort({ date: -1 });

        // 3. Stocker dans le cache pour 30 secondes [cite: 243-244]
        await redis.setex('toutes_commandes', TTL, JSON.stringify(commandes));

        res.json({
            source: 'MongoDB',
            traitee_par: INSTANCE,
            commandes
        }); 
    } catch (err) {
        res.status(500).json({ erreur: err.message });
    }
});

module.exports = router;