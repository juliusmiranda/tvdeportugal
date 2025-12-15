// Funções de comunicação com Google Apps Script

// Função para gerar hash SHA-256
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Função genérica para fazer requisições à API
async function apiRequest(action, data = {}) {
    try {
        const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
        
        const payload = {
            action: action,
            token: userData.token || '',
            ...data
        };

        const response = await fetch(CONFIG.API_URL, {
            method: 'POST',
            mode: 'no-cors', // Google Apps Script requer no-cors
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        // Com no-cors, não conseguimos ler a resposta diretamente
        // Vamos usar uma abordagem alternativa com JSONP ou assumir sucesso
        return { success: true, data: null };
    } catch (error) {
        console.error('Erro na requisição:', error);
        return { success: false, error: error.message };
    }
}

// Função para login
async function login(username, password) {
    try {
        const senhaHash = await hashPassword(password);
        
        // Simulação local para demonstração
        // Em produção, isso viria do Google Apps Script
        const demoUsers = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
        
        const user = demoUsers.find(u => u.username === username && u.senha_hash === senhaHash);
        
        if (user) {
            const token = generateToken();
            const userData = {
                token: token,
                user_id: user.user_id,
                nome: user.nome,
                tipo: user.tipo,
                empresa_id: user.empresa_id,
                veiculo_id: user.veiculo_id || null
            };
            
            localStorage.setItem('tvde_user', JSON.stringify(userData));
            return { success: true, data: userData };
        }
        
        return { success: false, error: 'Credenciais inválidas' };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Gerar token simples
function generateToken() {
    return 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Salvar localização
async function saveLocation(latitude, longitude, status) {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    
    const locationData = {
        user_id: userData.user_id,
        empresa_id: userData.empresa_id,
        latitude: latitude,
        longitude: longitude,
        timestamp: new Date().toISOString(),
        status: status
    };
    
    // Salvar localmente
    const locations = JSON.parse(localStorage.getItem('tvde_locations') || '[]');
    locations.push(locationData);
    
    // Manter apenas últimas 100 localizações
    if (locations.length > 100) {
        locations.shift();
    }
    
    localStorage.setItem('tvde_locations', JSON.stringify(locations));
    
    // Enviar para API (em produção)
    await apiRequest('salvarLocalizacao', locationData);
    
    return { success: true };
}

// Registar entrada (início de turno)
async function registrarEntrada() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    
    const entradaData = {
        user_id: userData.user_id,
        empresa_id: userData.empresa_id,
        entrada: new Date().toISOString()
    };
    
    localStorage.setItem('tvde_current_shift', JSON.stringify(entradaData));
    
    await apiRequest('registrarEntrada', entradaData);
    
    return { success: true, data: entradaData };
}

// Registar saída (fim de turno)
async function registrarSaida() {
    const currentShift = JSON.parse(localStorage.getItem('tvde_current_shift') || '{}');
    
    if (!currentShift.entrada) {
        return { success: false, error: 'Nenhum turno ativo' };
    }
    
    const saida = new Date();
    const entrada = new Date(currentShift.entrada);
    const duracao = Math.floor((saida - entrada) / 1000); // em segundos
    
    const saidaData = {
        ...currentShift,
        saida: saida.toISOString(),
        duracao: duracao
    };
    
    // Salvar no histórico
    const horasTrabalhadas = JSON.parse(localStorage.getItem('tvde_horas_trabalhadas') || '[]');
    horasTrabalhadas.push(saidaData);
    localStorage.setItem('tvde_horas_trabalhadas', JSON.stringify(horasTrabalhadas));
    
    // Limpar turno atual
    localStorage.removeItem('tvde_current_shift');
    
    await apiRequest('registrarSaida', saidaData);
    
    return { success: true, data: saidaData };
}

// Obter motoristas online (para admin)
async function getMotoristas(empresaId) {
    const demoUsers = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    const motoristas = demoUsers.filter(u => u.tipo === 'motorista' && u.empresa_id === empresaId);
    
    return { success: true, data: motoristas };
}

// Obter localizações (para mapa)
async function getLocations(empresaId) {
    const locations = JSON.parse(localStorage.getItem('tvde_locations') || '[]');
    const empresaLocations = locations.filter(l => l.empresa_id === empresaId);
    
    // Obter apenas a última localização de cada motorista
    const latestLocations = {};
    empresaLocations.forEach(loc => {
        if (!latestLocations[loc.user_id] || 
            new Date(loc.timestamp) > new Date(latestLocations[loc.user_id].timestamp)) {
            latestLocations[loc.user_id] = loc;
        }
    });
    
    return { success: true, data: Object.values(latestLocations) };
}

// Obter horas trabalhadas
async function getHorasTrabalhadas(userId = null, dataInicio = null, dataFim = null) {
    let horas = JSON.parse(localStorage.getItem('tvde_horas_trabalhadas') || '[]');
    
    if (userId) {
        horas = horas.filter(h => h.user_id === userId);
    }
    
    if (dataInicio) {
        horas = horas.filter(h => new Date(h.entrada) >= new Date(dataInicio));
    }
    
    if (dataFim) {
        horas = horas.filter(h => new Date(h.entrada) <= new Date(dataFim));
    }
    
    return { success: true, data: horas };
}

// Criar utilizador
async function createUser(userData) {
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    
    const newUser = {
        user_id: 'user_' + Date.now(),
        username: userData.username,
        senha_hash: await hashPassword(userData.senha),
        nome: userData.nome,
        tipo: userData.tipo,
        empresa_id: userData.empresa_id,
        veiculo_id: userData.veiculo_id || null,
        status: 'ativo',
        criado_em: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('tvde_demo_users', JSON.stringify(users));
    
    await apiRequest('criarUsuario', newUser);
    
    return { success: true, data: newUser };
}

// Criar empresa
async function createEmpresa(nome) {
    const empresas = JSON.parse(localStorage.getItem('tvde_empresas') || '[]');
    
    const newEmpresa = {
        empresa_id: 'emp_' + Date.now(),
        nome: nome,
        status: 'ativa',
        criado_em: new Date().toISOString()
    };
    
    empresas.push(newEmpresa);
    localStorage.setItem('tvde_empresas', JSON.stringify(empresas));
    
    await apiRequest('criarEmpresa', newEmpresa);
    
    return { success: true, data: newEmpresa };
}

// Criar veículo
async function createVeiculo(veiculoData) {
    const veiculos = JSON.parse(localStorage.getItem('tvde_veiculos') || '[]');
    
    const newVeiculo = {
        veiculo_id: 'vei_' + Date.now(),
        empresa_id: veiculoData.empresa_id,
        matricula: veiculoData.matricula,
        modelo: veiculoData.modelo,
        status: 'ativo',
        criado_em: new Date().toISOString()
    };
    
    veiculos.push(newVeiculo);
    localStorage.setItem('tvde_veiculos', JSON.stringify(veiculos));
    
    await apiRequest('criarVeiculo', newVeiculo);
    
    return { success: true, data: newVeiculo };
}

// Obter empresas
function getEmpresas() {
    const empresas = JSON.parse(localStorage.getItem('tvde_empresas') || '[]');
    return { success: true, data: empresas };
}

// Obter veículos
function getVeiculos(empresaId) {
    const veiculos = JSON.parse(localStorage.getItem('tvde_veiculos') || '[]');
    const empresaVeiculos = empresaId ? veiculos.filter(v => v.empresa_id === empresaId) : veiculos;
    return { success: true, data: empresaVeiculos };
}

// Atualizar status de utilizador
async function updateUserStatus(userId, status) {
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    const userIndex = users.findIndex(u => u.user_id === userId);
    
    if (userIndex !== -1) {
        users[userIndex].status = status;
        localStorage.setItem('tvde_demo_users', JSON.stringify(users));
        
        await apiRequest('updateUserStatus', { user_id: userId, status: status });
        
        return { success: true };
    }
    
    return { success: false, error: 'Utilizador não encontrado' };
}