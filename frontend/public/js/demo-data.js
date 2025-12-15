// Script para inicializar dados de demonstração
// Execute este script uma vez para criar dados de teste

async function initDemoData() {
    // Verificar se já existem dados
    const existingUsers = localStorage.getItem('tvde_demo_users');
    if (existingUsers && JSON.parse(existingUsers).length > 0) {
        console.log('Dados demo já existem');
        return;
    }
    
    console.log('Criando dados de demonstração...');
    
    // Função auxiliar para hash
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    
    // Criar empresas
    const empresas = [
        {
            empresa_id: 'emp_001',
            nome: 'TVDE Lisboa',
            status: 'ativa',
            criado_em: new Date().toISOString()
        },
        {
            empresa_id: 'emp_002',
            nome: 'TVDE Porto',
            status: 'ativa',
            criado_em: new Date().toISOString()
        }
    ];
    localStorage.setItem('tvde_empresas', JSON.stringify(empresas));
    
    // Criar veículos
    const veiculos = [
        {
            veiculo_id: 'vei_001',
            empresa_id: 'emp_001',
            matricula: 'AB-12-CD',
            modelo: 'Toyota Prius',
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            veiculo_id: 'vei_002',
            empresa_id: 'emp_001',
            matricula: 'EF-34-GH',
            modelo: 'Nissan Leaf',
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            veiculo_id: 'vei_003',
            empresa_id: 'emp_001',
            matricula: 'IJ-56-KL',
            modelo: 'Mercedes-Benz Classe E',
            status: 'ativo',
            criado_em: new Date().toISOString()
        }
    ];
    localStorage.setItem('tvde_veiculos', JSON.stringify(veiculos));
    
    // Criar utilizadores
    const users = [
        {
            user_id: 'user_super',
            username: 'superadmin',
            senha_hash: await hashPassword('admin123'),
            nome: 'Super Admin',
            tipo: 'super_admin',
            empresa_id: null,
            veiculo_id: null,
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            user_id: 'user_admin_001',
            username: 'admin',
            senha_hash: await hashPassword('admin123'),
            nome: 'Admin Lisboa',
            tipo: 'admin',
            empresa_id: 'emp_001',
            veiculo_id: null,
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            user_id: 'user_mot_001',
            username: 'joao',
            senha_hash: await hashPassword('joao123'),
            nome: 'Jo\u00e3o Silva',
            tipo: 'motorista',
            empresa_id: 'emp_001',
            veiculo_id: 'vei_001',
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            user_id: 'user_mot_002',
            username: 'maria',
            senha_hash: await hashPassword('maria123'),
            nome: 'Maria Santos',
            tipo: 'motorista',
            empresa_id: 'emp_001',
            veiculo_id: 'vei_002',
            status: 'ativo',
            criado_em: new Date().toISOString()
        },
        {
            user_id: 'user_mot_003',
            username: 'pedro',
            senha_hash: await hashPassword('pedro123'),
            nome: 'Pedro Costa',
            tipo: 'motorista',
            empresa_id: 'emp_001',
            veiculo_id: 'vei_003',
            status: 'ativo',
            criado_em: new Date().toISOString()
        }
    ];
    localStorage.setItem('tvde_demo_users', JSON.stringify(users));
    
    // Criar algumas localizações de exemplo (Lisboa)
    const locations = [
        {
            user_id: 'user_mot_001',
            empresa_id: 'emp_001',
            latitude: 38.7223,
            longitude: -9.1393,
            timestamp: new Date().toISOString(),
            status: 'online'
        },
        {
            user_id: 'user_mot_002',
            empresa_id: 'emp_001',
            latitude: 38.7369,
            longitude: -9.1425,
            timestamp: new Date().toISOString(),
            status: 'online'
        }
    ];
    localStorage.setItem('tvde_locations', JSON.stringify(locations));
    
    // Criar alguns registos de horas
    const horasTrabalhadas = [
        {
            user_id: 'user_mot_001',
            empresa_id: 'emp_001',
            entrada: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            saida: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            duracao: 3.5 * 60 * 60 // 3.5 horas em segundos
        },
        {
            user_id: 'user_mot_002',
            empresa_id: 'emp_001',
            entrada: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
            saida: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            duracao: 4 * 60 * 60 // 4 horas em segundos
        }
    ];
    localStorage.setItem('tvde_horas_trabalhadas', JSON.stringify(horasTrabalhadas));
    
    console.log('Dados de demonstra\u00e7\u00e3o criados com sucesso!');
    console.log('\nCredenciais de acesso:');
    console.log('Super Admin: superadmin / admin123');
    console.log('Admin Empresa: admin / admin123');
    console.log('Motorista 1: joao / joao123');
    console.log('Motorista 2: maria / maria123');
    console.log('Motorista 3: pedro / pedro123');
    
    alert('Dados demo criados!\n\nCredenciais:\nSuper Admin: superadmin/admin123\nAdmin: admin/admin123\nMotorista: joao/joao123');
}

// Executar automaticamente ao carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemoData);
} else {
    initDemoData();
}