// Configuração do Google Apps Script
// IMPORTANTE: Substitua esta URL pela URL do seu Google Apps Script depois de fazer deploy
const CONFIG = {
    // URL do Google Apps Script (Web App)
    API_URL: 'https://script.google.com/macros/s/AKfycbzSt6BZ90drrWa0sbWMA5EKDCb4DoATwWKYJPWU5FcgOxuPcNJGrpPyWvgNGe9RvOau/exec',
    
    // Intervalo de atualização de localização (em milissegundos)
    LOCATION_UPDATE_INTERVAL: 15000, // 15 segundos
    
    // Intervalo de atualização do mapa (em milissegundos)
    MAP_UPDATE_INTERVAL: 20000, // 20 segundos
    
    // Configurações de hash
    HASH_ALGORITHM: 'SHA-256',
    
    // Versão da aplicação
    APP_VERSION: '1.0.0'
};

// Função para atualizar a URL da API
function updateApiUrl(newUrl) {
    CONFIG.API_URL = newUrl;
    localStorage.setItem('tvde_api_url', newUrl);
}

// Carregar URL da API do localStorage se existir
const savedApiUrl = localStorage.getItem('tvde_api_url');
if (savedApiUrl) {
    CONFIG.API_URL = savedApiUrl;
}
