// Gestão de Horas de Trabalho

let shiftTimer = null;

// Inicializar página do motorista
function initMotoristaPage() {
    // Verificar se há turno ativo
    const currentShift = JSON.parse(localStorage.getItem('tvde_current_shift') || 'null');
    
    if (currentShift && currentShift.entrada) {
        showActiveShift(currentShift);
        startShiftTimer();
    } else {
        showShiftStart();
    }
    
    // Atualizar resumo de horas
    updateHoursSummary();
    
    // Configurar botões
    setupMotoristaButtons();
    
    // Inicializar geolocalização
    initGeolocation();
    
    // Carregar informação do veículo
    loadVehicleInfo();
}

// Configurar botões do motorista
function setupMotoristaButtons() {
    // Botão toggle online/offline
    const toggleBtn = document.getElementById('toggleOnlineBtn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleOnlineStatus);
    }
    
    // Botão entrar
    const entrarBtn = document.getElementById('entrarBtn');
    if (entrarBtn) {
        entrarBtn.addEventListener('click', handleEntrar);
    }
    
    // Botão sair
    const sairBtn = document.getElementById('sairBtn');
    if (sairBtn) {
        sairBtn.addEventListener('click', handleSair);
    }
}

// Toggle status online/offline
function toggleOnlineStatus() {
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const toggleBtn = document.getElementById('toggleOnlineBtn');
    
    if (isOnline) {
        // Ficar offline
        stopTracking();
        statusIndicator.classList.remove('online');
        statusIndicator.classList.add('offline');
        statusText.textContent = 'Offline';
        toggleBtn.textContent = 'Ficar Online';
        toggleBtn.classList.remove('btn-danger');
        toggleBtn.classList.add('btn-success');
    } else {
        // Ficar online
        startTracking();
        statusIndicator.classList.remove('offline');
        statusIndicator.classList.add('online');
        statusText.textContent = 'Online';
        toggleBtn.textContent = 'Ficar Offline';
        toggleBtn.classList.remove('btn-success');
        toggleBtn.classList.add('btn-danger');
    }
}

// Entrar no turno
async function handleEntrar() {
    const result = await registrarEntrada();
    
    if (result.success) {
        showActiveShift(result.data);
        startShiftTimer();
    } else {
        alert('Erro ao registar entrada: ' + result.error);
    }
}

// Sair do turno
async function handleSair() {
    if (!confirm('Deseja terminar o turno?')) return;
    
    const result = await registrarSaida();
    
    if (result.success) {
        showShiftStart();
        stopShiftTimer();
        updateHoursSummary();
        
        // Mostrar resumo do turno
        const duracao = formatDuration(result.data.duracao);
        alert(`Turno terminado!\nDuração: ${duracao}`);
    } else {
        alert('Erro ao registar saída: ' + result.error);
    }
}

// Mostrar turno ativo
function showActiveShift(shiftData) {
    const currentShiftDiv = document.getElementById('currentShift');
    const shiftStartDiv = document.getElementById('shiftStart_');
    const shiftStartSpan = document.getElementById('shiftStart');
    
    if (currentShiftDiv) currentShiftDiv.style.display = 'block';
    if (shiftStartDiv) shiftStartDiv.style.display = 'none';
    
    if (shiftStartSpan) {
        const entrada = new Date(shiftData.entrada);
        shiftStartSpan.textContent = entrada.toLocaleTimeString('pt-PT');
    }
}

// Mostrar botão de entrar
function showShiftStart() {
    const currentShiftDiv = document.getElementById('currentShift');
    const shiftStartDiv = document.getElementById('shiftStart_');
    
    if (currentShiftDiv) currentShiftDiv.style.display = 'none';
    if (shiftStartDiv) shiftStartDiv.style.display = 'block';
}

// Iniciar timer do turno
function startShiftTimer() {
    updateShiftDuration();
    shiftTimer = setInterval(updateShiftDuration, 1000);
}

// Parar timer do turno
function stopShiftTimer() {
    if (shiftTimer) {
        clearInterval(shiftTimer);
        shiftTimer = null;
    }
}

// Atualizar duração do turno
function updateShiftDuration() {
    const currentShift = JSON.parse(localStorage.getItem('tvde_current_shift') || 'null');
    
    if (!currentShift || !currentShift.entrada) {
        stopShiftTimer();
        return;
    }
    
    const entrada = new Date(currentShift.entrada);
    const agora = new Date();
    const duracao = Math.floor((agora - entrada) / 1000); // em segundos
    
    const durationSpan = document.getElementById('shiftDuration');
    if (durationSpan) {
        durationSpan.textContent = formatDuration(duracao);
    }
}

// Formatar duração (segundos para HH:MM:SS)
function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Atualizar resumo de horas
function updateHoursSummary() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const horasTrabalhadas = JSON.parse(localStorage.getItem('tvde_horas_trabalhadas') || '[]');
    
    const userHoras = horasTrabalhadas.filter(h => h.user_id === userData.user_id);
    
    // Horas de hoje
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const horasHoje = userHoras
        .filter(h => new Date(h.entrada) >= hoje)
        .reduce((total, h) => total + (h.duracao || 0), 0);
    
    // Horas do mês
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    
    const horasMes = userHoras
        .filter(h => new Date(h.entrada) >= inicioMes)
        .reduce((total, h) => total + (h.duracao || 0), 0);
    
    // Atualizar UI
    const horasTodayEl = document.getElementById('hoursToday');
    const horasMonthEl = document.getElementById('hoursMonth');
    
    if (horasTodayEl) {
        horasTodayEl.textContent = formatHours(horasHoje);
    }
    
    if (horasMonthEl) {
        horasMonthEl.textContent = formatHours(horasMes);
    }
}

// Formatar horas (segundos para "Xh Ym")
function formatHours(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

// Carregar informação do veículo
function loadVehicleInfo() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const veiculos = JSON.parse(localStorage.getItem('tvde_veiculos') || '[]');
    
    const veiculo = veiculos.find(v => v.veiculo_id === userData.veiculo_id);
    
    const vehicleDetailsEl = document.getElementById('vehicleDetails');
    if (vehicleDetailsEl) {
        if (veiculo) {
            vehicleDetailsEl.textContent = `${veiculo.modelo} - ${veiculo.matricula}`;
        } else {
            vehicleDetailsEl.textContent = 'Não associado';
        }
    }
}