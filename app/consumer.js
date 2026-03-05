const amqp = require('amqplib');

// Fonction principale pour démarrer le consommateur de messages
async function demarrerConsommateur() {
    try {
        // 1. Connexion au serveur RabbitMQ avec les identifiants admin/admin [cite: 288]
        const conn = await amqp.connect('amqp://admin:admin@rabbitmq');
        
        // 2. Création d'un canal de communication [cite: 290]
        const channel = await conn.createChannel();
        
        // 3. Définition de la file d'attente (doit être la même que celle du producteur) [cite: 290]
        const QUEUE = 'commandes';
        
        // 4. S'assurer que la file existe (durable: true signifie qu'elle survit au redémarrage) [cite: 291]
        await channel.assertQueue(QUEUE, { durable: true });

        console.log('📡 Consommateur en attente de messages...');

        // 5. Commencer à lire les messages de la file [cite: 293]
        channel.consume(QUEUE, (msg) => {
            if (msg) {
                // Conversion du message binaire en objet JSON [cite: 295]
                const commande = JSON.parse(msg.content.toString());

                // Affichage de la notification dans la console [cite: 296]
                console.log('------------------------------------------');
                console.log('🔔 NOUVELLE COMMANDE REÇUE !');
                console.log('👤 Client   :', commande.client); 
                console.log('📦 Produit  :', commande.produit); 
                console.log('🆔 ID       :', commande.id); 
                console.log('📧 Statut   : Email de confirmation envoyé (simulé)'); 
                console.log('------------------------------------------');

                // 6. Accuser réception du message pour qu'il soit supprimé de la file [cite: 306]
                channel.ack(msg);
            }
        });
    } catch (err) {
        // En cas d'erreur de connexion, on réessaie après 5 secondes [cite: 308]
        console.error('❌ Erreur RabbitMQ (Consumer):', err.message);
        setTimeout(demarrerConsommateur, 5000);
    }
}

// Lancement du service [cite: 308]
demarrerConsommateur();