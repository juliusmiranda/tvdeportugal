// Funções de Administração

let map = null;
let markers = {};
let mapUpdateInterval = null;

// Inicializar página empresa
function initEmpresaAdminPage() {
    setupTabs();
    loadDashboard();
    setupEmpresaForms();
    
    // Atualizar dashboard a cada 30 segundos
    setInterval(loadDashboard, 30000);
}

// Inicializar página super admin
function initSuperAdminPage() {
    setupTabs();
    loadSuperAdminData();
    setupSuperAdminForms();
}

// Configurar tabs
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

// Trocar tab
function switchTab(tabName) {
    // Atualizar botões
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Atualizar conteúdo
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = 'none';
    });
    document.getElementById(tabName).classList.add('active');
    document.getElementById(tabName).style.display = 'block';
    
    // Ações específicas por tab
    if (tabName === 'mapa') {
        initMap();
    } else if (tabName === 'motoristas') {
        loadMotoristasList();
    } else if (tabName === 'veiculos') {
        loadVeiculosList();
    } else if (tabName === 'relatorios') {
        loadRelatorios();
    } else if (tabName === 'empresas') {
        loadEmpresasList();
    } else if (tabName === 'admins') {
        loadAdminsList();
    }
}

// Carregar dashboard
async function loadDashboard() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const result = await getMotoristas(userData.empresa_id);
    
    if (result.success) {
        const motoristas = result.data;
        const locationsResult = await getLocations(userData.empresa_id);
        
        let motoristasOnline = 0;
        if (locationsResult.success) {
            const recentLocations = locationsResult.data.filter(loc => {
                const diff = Date.now() - new Date(loc.timestamp).getTime();
                return diff < 5 * 60 * 1000 && loc.status === 'online'; // últimos 5 minutos
            });
            motoristasOnline = recentLocations.length;
        }
        
        // Atualizar estatísticas
        updateStat('motoristasOnline', motoristasOnline);
        updateStat('totalMotoristas', motoristas.length);
        
        // Calcular horas
        const horasResult = await getHorasTrabalhadas();
        if (horasResult.success) {
            const horas = horasResult.data.filter(h => h.empresa_id === userData.empresa_id);
            
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            
            const horasHoje = horas
                .filter(h => new Date(h.entrada) >= hoje)
                .reduce((total, h) => total + (h.duracao || 0), 0);
            
            const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
            const horasMes = horas
                .filter(h => new Date(h.entrada) >= inicioMes)
                .reduce((total, h) => total + (h.duracao || 0), 0);
            
            updateStat('horasHoje', Math.floor(horasHoje / 3600) + 'h');
            updateStat('horasMes', Math.floor(horasMes / 3600) + 'h');
        }
    }
}

// Atualizar estatística
function updateStat(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}

// Inicializar mapa
function initMap() {
    if (map) return; // Já inicializado
    
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;
    
    // Criar mapa centrado em Lisboa
    map = L.map('map').setView([38.7223, -9.1393], 12);
    
    // Adicionar tiles do OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Carregar localizações
    updateMapMarkers();
    
    // Atualizar a cada intervalo
    if (mapUpdateInterval) clearInterval(mapUpdateInterval);
    mapUpdateInterval = setInterval(updateMapMarkers, CONFIG.MAP_UPDATE_INTERVAL);
}

// Atualizar marcadores no mapa
async function updateMapMarkers() {
    if (!map) return;
    
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const locationsResult = await getLocations(userData.empresa_id);
    
    if (!locationsResult.success) return;
    
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    const veiculos = JSON.parse(localStorage.getItem('tvde_veiculos') || '[]');
    
    // Remover marcadores antigos
    Object.values(markers).forEach(marker => map.removeLayer(marker));
    markers = {};
    
    // Adicionar novos marcadores
    locationsResult.data.forEach(loc => {
        const user = users.find(u => u.user_id === loc.user_id);
        if (!user) return;
        
        const veiculo = veiculos.find(v => v.veiculo_id === user.veiculo_id);
        const isOnline = loc.status === 'online';
        
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                width: 32px;
                height: 32px;
                background: ${isOnline ? '#10b981' : '#71717a'};
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [32, 32]
        });
        
        const marker = L.marker([loc.latitude, loc.longitude], { icon })
            .bindPopup(`
                <div style="color: #1a1a2e; font-family: 'Work Sans', sans-serif;">
                    <strong>${user.nome}</strong><br>
                    Status: ${isOnline ? 'Online' : 'Offline'}<br>
                    ${veiculo ? `Veículo: ${veiculo.modelo} - ${veiculo.matricula}` : 'Sem veículo'}<br>
                    <small>${new Date(loc.timestamp).toLocaleTimeString('pt-PT')}</small>
                </div>
            `)
            .addTo(map);
        
        markers[loc.user_id] = marker;
    });
}

// Configurar formulários empresa
function setupEmpresaForms() {
    // Botão adicionar motorista
    const addMotoristaBtn = document.getElementById('addMotoristaBtn');
    if (addMotoristaBtn) {
        addMotoristaBtn.addEventListener('click', () => openModal('modalMotorista'));
    }
    
    // Botão adicionar veículo
    const addVeiculoBtn = document.getElementById('addVeiculoBtn');
    if (addVeiculoBtn) {
        addVeiculoBtn.addEventListener('click', () => openModal('modalVeiculo'));
    }
    
    // Formulário motorista
    const formMotorista = document.getElementById('formMotorista');
    if (formMotorista) {
        formMotorista.addEventListener('submit', handleAddMotorista);
    }
    
    // Formulário veículo
    const formVeiculo = document.getElementById('formVeiculo');
    if (formVeiculo) {
        formVeiculo.addEventListener('submit', handleAddVeiculo);
    }
    
    // Botões de fechar modal
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });
    
    // Carregar veículos no select
    loadVeiculosSelect();
}

// Abrir modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

// Fechar modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Adicionar motorista
async function handleAddMotorista(e) {
    e.preventDefault();
    
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    
    const motoristaData = {
        nome: document.getElementById('motoristaNome').value,
        username: document.getElementById('motoristaUser').value,
        senha: document.getElementById('motoristaSenha').value,
        tipo: 'motorista',
        empresa_id: userData.empresa_id,
        veiculo_id: document.getElementById('motoristaVeiculo').value || null
    };
    
    const result = await createUser(motoristaData);
    
    if (result.success) {
        alert('Motorista criado com sucesso!');
        closeModal('modalMotorista');
        document.getElementById('formMotorista').reset();
        loadMotoristasList();
    } else {
        alert('Erro ao criar motorista: ' + result.error);
    }
}

// Adicionar veículo
async function handleAddVeiculo(e) {
    e.preventDefault();
    
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    
    const veiculoData = {
        matricula: document.getElementById('veiculoMatricula').value,
        modelo: document.getElementById('veiculoModelo').value,
        empresa_id: userData.empresa_id
    };
    
    const result = await createVeiculo(veiculoData);
    
    if (result.success) {
        alert('Veículo criado com sucesso!');
        closeModal('modalVeiculo');
        document.getElementById('formVeiculo').reset();
        loadVeiculosList();
        loadVeiculosSelect();
    } else {
        alert('Erro ao criar veículo: ' + result.error);
    }
}

// Carregar lista de motoristas
async function loadMotoristasList() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const result = await getMotoristas(userData.empresa_id);
    
    const listContainer = document.getElementById('motoristasList');
    if (!listContainer) return;
    
    if (result.success && result.data.length > 0) {
        const veiculos = JSON.parse(localStorage.getItem('tvde_veiculos') || '[]');
        
        listContainer.innerHTML = result.data.map(motorista => {
            const veiculo = veiculos.find(v => v.veiculo_id === motorista.veiculo_id);
            return `
                <div class="list-item">
                    <div class="list-item-info">
                        <h4>${motorista.nome}</h4>
                        <p>Utilizador: ${motorista.username}</p>
                        <p>Veículo: ${veiculo ? `${veiculo.modelo} - ${veiculo.matricula}` : 'Não associado'}</p>
                        <p>Status: ${motorista.status}</p>
                    </div>
                    <div class="list-item-actions">
                        <button class="btn btn-secondary" onclick="toggleUserStatus('${motorista.user_id}', '${motorista.status}')">
                            ${motorista.status === 'ativo' ? 'Bloquear' : 'Ativar'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        listContainer.innerHTML = '<p style="color: #a1a1aa;">Nenhum motorista cadastrado</p>';
    }
}

// Carregar lista de veículos
function loadVeiculosList() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const result = getVeiculos(userData.empresa_id);
    
    const listContainer = document.getElementById('veiculosList');
    if (!listContainer) return;
    
    if (result.success && result.data.length > 0) {
        listContainer.innerHTML = result.data.map(veiculo => `
            <div class="list-item">
                <div class="list-item-info">
                    <h4>${veiculo.modelo}</h4>
                    <p>Matrícula: ${veiculo.matricula}</p>
                    <p>Status: ${veiculo.status}</p>
                </div>
            </div>
        `).join('');
    } else {
        listContainer.innerHTML = '<p style="color: #a1a1aa;">Nenhum veículo cadastrado</p>';
    }
}

// Carregar veículos no select
function loadVeiculosSelect() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const result = getVeiculos(userData.empresa_id);
    
    const select = document.getElementById('motoristaVeiculo');
    if (!select) return;
    
    select.innerHTML = '<option value="">Sem veículo</option>';
    
    if (result.success) {
        result.data.forEach(veiculo => {
            const option = document.createElement('option');
            option.value = veiculo.veiculo_id;
            option.textContent = `${veiculo.modelo} - ${veiculo.matricula}`;
            select.appendChild(option);
        });
    }
}

// Toggle status de utilizador
async function toggleUserStatus(userId, currentStatus) {
    const newStatus = currentStatus === 'ativo' ? 'bloqueado' : 'ativo';
    
    if (!confirm(`Deseja ${newStatus === 'bloqueado' ? 'bloquear' : 'ativar'} este utilizador?`)) {
        return;
    }
    
    const result = await updateUserStatus(userId, newStatus);
    
    if (result.success) {
        alert('Status atualizado com sucesso!');
        loadMotoristasList();
    } else {
        alert('Erro ao atualizar status: ' + result.error);
    }
}

// Carregar relatórios
async function loadRelatorios() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    const result = await getHorasTrabalhadas();
    
    if (!result.success) return;
    
    const horas = result.data.filter(h => h.empresa_id === userData.empresa_id);
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    
    const listContainer = document.getElementById('relatoriosList');
    if (!listContainer) return;
    
    if (horas.length > 0) {
        listContainer.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Motorista</th>
                        <th>Entrada</th>
                        <th>Saída</th>
                        <th>Duração</th>
                    </tr>
                </thead>
                <tbody>
                    ${horas.map(h => {
                        const user = users.find(u => u.user_id === h.user_id);
                        return `
                            <tr>
                                <td>${user ? user.nome : 'Desconhecido'}</td>
                                <td>${new Date(h.entrada).toLocaleString('pt-PT')}</td>
                                <td>${h.saida ? new Date(h.saida).toLocaleString('pt-PT') : '-'}</td>
                                <td>${formatDuration(h.duracao || 0)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    } else {
        listContainer.innerHTML = '<p style="color: #a1a1aa;">Nenhum registo encontrado</p>';
    }
    
    // Carregar motoristas no filtro
    const filterSelect = document.getElementById('filterMotorista');
    if (filterSelect) {
        const motoristas = users.filter(u => u.tipo === 'motorista' && u.empresa_id === userData.empresa_id);
        filterSelect.innerHTML = '<option value="">Todos os motoristas</option>' +
            motoristas.map(m => `<option value="${m.user_id}">${m.nome}</option>`).join('');
    }
    
    // Botão exportar CSV
    const exportBtn = document.getElementById('exportCsvBtn');
    if (exportBtn) {
        exportBtn.onclick = () => exportToCSV(horas, users);
    }
}

// Exportar para CSV
function exportToCSV(horas, users) {
    const csv = [
        ['Motorista', 'Entrada', 'Saída', 'Duração (horas)'],
        ...horas.map(h => {
            const user = users.find(u => u.user_id === h.user_id);
            return [
                user ? user.nome : 'Desconhecido',
                new Date(h.entrada).toLocaleString('pt-PT'),
                h.saida ? new Date(h.saida).toLocaleString('pt-PT') : '-',
                (h.duracao / 3600).toFixed(2)
            ];
        })
    ];
    
    const csvContent = csv.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio_horas_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

// Funções Super Admin
function setupSuperAdminForms() {
    const addEmpresaBtn = document.getElementById('addEmpresaBtn');
    if (addEmpresaBtn) {
        addEmpresaBtn.addEventListener('click', () => openModal('modalEmpresa'));
    }
    
    const addAdminBtn = document.getElementById('addAdminBtn');
    if (addAdminBtn) {
        addAdminBtn.addEventListener('click', () => {
            loadEmpresasSelect();
            openModal('modalAdmin');
        });
    }
    
    const formEmpresa = document.getElementById('formEmpresa');
    if (formEmpresa) {
        formEmpresa.addEventListener('submit', handleAddEmpresa);
    }
    
    const formAdmin = document.getElementById('formAdmin');
    if (formAdmin) {
        formAdmin.addEventListener('submit', handleAddAdmin);
    }
    
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) closeModal(modal.id);
        });
    });
}

async function handleAddEmpresa(e) {
    e.preventDefault();
    
    const nome = document.getElementById('empresaNome').value;
    const result = await createEmpresa(nome);
    
    if (result.success) {
        alert('Empresa criada com sucesso!');
        closeModal('modalEmpresa');
        document.getElementById('formEmpresa').reset();
        loadEmpresasList();
    } else {
        alert('Erro ao criar empresa: ' + result.error);
    }
}

async function handleAddAdmin(e) {
    e.preventDefault();
    
    const adminData = {
        nome: document.getElementById('adminNome').value,
        username: document.getElementById('adminUser').value,
        senha: document.getElementById('adminSenha').value,
        tipo: 'admin',
        empresa_id: document.getElementById('adminEmpresa').value
    };
    
    const result = await createUser(adminData);
    
    if (result.success) {
        alert('Administrador criado com sucesso!');
        closeModal('modalAdmin');
        document.getElementById('formAdmin').reset();
        loadAdminsList();
    } else {
        alert('Erro ao criar administrador: ' + result.error);
    }
}

function loadSuperAdminData() {
    loadEmpresasList();
    loadSuperStats();
}

function loadEmpresasList() {
    const result = getEmpresas();
    const listContainer = document.getElementById('empresasList');
    if (!listContainer) return;
    
    if (result.success && result.data.length > 0) {
        listContainer.innerHTML = result.data.map(empresa => `
            <div class="list-item">
                <div class="list-item-info">
                    <h4>${empresa.nome}</h4>
                    <p>Status: ${empresa.status}</p>
                    <p>Criada em: ${new Date(empresa.criado_em).toLocaleDateString('pt-PT')}</p>
                </div>
            </div>
        `).join('');
    } else {
        listContainer.innerHTML = '<p style="color: #a1a1aa;">Nenhuma empresa cadastrada</p>';
    }
}

function loadAdminsList() {
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    const admins = users.filter(u => u.tipo === 'admin');
    const empresas = JSON.parse(localStorage.getItem('tvde_empresas') || '[]');
    
    const listContainer = document.getElementById('adminsList');
    if (!listContainer) return;
    
    if (admins.length > 0) {
        listContainer.innerHTML = admins.map(admin => {
            const empresa = empresas.find(e => e.empresa_id === admin.empresa_id);
            return `
                <div class="list-item">
                    <div class="list-item-info">
                        <h4>${admin.nome}</h4>
                        <p>Utilizador: ${admin.username}</p>
                        <p>Empresa: ${empresa ? empresa.nome : 'Desconhecida'}</p>
                        <p>Status: ${admin.status}</p>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        listContainer.innerHTML = '<p style="color: #a1a1aa;">Nenhum administrador cadastrado</p>';
    }
}

function loadSuperStats() {
    const empresas = JSON.parse(localStorage.getItem('tvde_empresas') || '[]');
    const users = JSON.parse(localStorage.getItem('tvde_demo_users') || '[]');
    const motoristas = users.filter(u => u.tipo === 'motorista');
    const empresasAtivas = empresas.filter(e => e.status === 'ativa');
    
    updateStat('totalEmpresas', empresas.length);
    updateStat('totalMotoristas', motoristas.length);
    updateStat('empresasAtivas', empresasAtivas.length);
    updateStat('motoristasOnline', 0); // TODO: calcular motoristas online
}

function loadEmpresasSelect() {
    const result = getEmpresas();
    const select = document.getElementById('adminEmpresa');
    if (!select) return;
    
    select.innerHTML = '<option value="">Selecione uma empresa</option>';
    
    if (result.success) {
        result.data.forEach(empresa => {
            const option = document.createElement('option');
            option.value = empresa.empresa_id;
            option.textContent = empresa.nome;
            select.appendChild(option);
        });
    }
}

// Verificar qual página e inicializar
if (window.location.pathname.includes('empresa.html')) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEmpresaAdminPage);
    } else {
        initEmpresaAdminPage();
    }
}