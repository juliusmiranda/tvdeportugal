// Gestão de Geolocalização

let watchId = null;
let isOnline = false;
let locationInterval = null;

// Inicializar geolocalização
function initGeolocation() {
    if (!navigator.geolocation) {
        console.error('Geolocalização não suportada');
        updateGPSStatus('Não suportado');
        return;
    }
    
    updateGPSStatus('Inativo');
}

// Começar a rastrear localização
function startTracking() {
    if (watchId) return;
    
    isOnline = true;
    
    // Obter localização inicial
    navigator.geolocation.getCurrentPosition(
        position => {
            handleLocationUpdate(position);
            updateGPSStatus('Ativo');
        },
        error => {
            console.error('Erro ao obter localização:', error);
            updateGPSStatus('Erro: ' + error.message);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
    
    // Configurar atualizações periódicas
    locationInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
            handleLocationUpdate,
            error => console.error('Erro ao atualizar localização:', error),
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    }, CONFIG.LOCATION_UPDATE_INTERVAL);
}

// Parar rastreamento
function stopTracking() {
    if (locationInterval) {
        clearInterval(locationInterval);
        locationInterval = null;
    }
    
    isOnline = false;
    updateGPSStatus('Inativo');
}

// Manipular atualização de localização
async function handleLocationUpdate(position) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;
    
    // Salvar localização
    await saveLocation(latitude, longitude, isOnline ? 'online' : 'offline');
    
    // Atualizar UI
    updateLastUpdate();
}

// Atualizar status do GPS na UI
function updateGPSStatus(status) {
    const gpsStatusEl = document.getElementById('gpsStatus');
    if (gpsStatusEl) {
        gpsStatusEl.textContent = status;
    }
}

// Atualizar última atualização
function updateLastUpdate() {
    const lastUpdateEl = document.getElementById('lastUpdate');
    if (lastUpdateEl) {
        const now = new Date();
        lastUpdateEl.textContent = `Última atualização: ${now.toLocaleTimeString('pt-PT')}`;
    }
}

// Função para obter distância entre dois pontos (em km)
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Raio da Terra em km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Inicializar ao carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGeolocation);
} else {
    initGeolocation();
}