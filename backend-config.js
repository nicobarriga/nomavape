// Configuración del Backend - CREDENCIALES PRIVADAS
// ⚠️ NUNCA subir este archivo a Git o exponerlo públicamente

const BACKEND_CONFIG = {
    // Supabase - Credenciales actualizadas
    SUPABASE_URL: 'https://qfomiierchksyfhxoukj.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmb21paWVyY2hrc3lmaHhvdWtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEwMjgxNTYsImV4cCI6MjA2NjYwNDE1Nn0.HqlptdYXjd2s9q8xHEmgQPyf6a95fosb0YT5b4asMA8',
    
    // Mercado Pago - CREDENCIALES PRIVADAS (solo para backend)
    MERCADOPAGO_ACCESS_TOKEN: 'APP_USR-4776965390174710-091607-f5999446188409a7a91d4903ac247be2-2603511591',
    MERCADOPAGO_CLIENT_ID: '4776965390174710',
    MERCADOPAGO_CLIENT_SECRET: 'T5KbWSMOdnFtlNcxtFjZQnQ2LSDn5sVz',
    
    // Configuración del servidor
    PORT: process.env.PORT || 3001,
    NODE_ENV: process.env.NODE_ENV || 'development',
    BASE_URL: 'https://api.nomavape.cl'
};

module.exports = BACKEND_CONFIG;
