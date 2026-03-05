const Redis = require('ioredis');
// كنربطو مع الحاوية اللي سميتها 'redis' في docker-compose
const redis = new Redis({ host: 'redis', port: 6379 });

redis.on('connect', () => console.log('✅ Redis connecté')); 

module.exports = redis; 