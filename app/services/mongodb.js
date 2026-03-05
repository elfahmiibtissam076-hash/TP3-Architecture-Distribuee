
const mongoose = require('mongoose');

// Définition du schéma de la commande [cite: 156]
const CommandeSchema = new mongoose.Schema({
  produit: { type: String, required: true },
  quantite: { type: Number, required: true },
  client: { type: String, required: true },
  statut: { type: String, default: 'en_attente' },
  date: { type: Date, default: Date.now }
}); 

const Commande = mongoose.model('Commande', CommandeSchema);

// Fonction pour se connecter à la base de données [cite: 164]
async function connectMongo() {
  await mongoose.connect('mongodb://mongodb:27017/boutique');
  console.log('✅ MongoDB connecté');
} 

module.exports = { connectMongo, Commande };