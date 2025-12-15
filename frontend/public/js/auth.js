// Autenticação

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const loginButton = document.querySelector('[data-testid="login-button"]');
    const loginButtonText = document.getElementById('loginButtonText');
    const loginSpinner = document.getElementById('loginSpinner');
    const errorDiv = document.getElementById('loginError');
    
    // Mostrar loading
    loginButton.disabled = true;
    loginButtonText.style.display = 'none';
    loginSpinner.style.display = 'inline-block';
    errorDiv.style.display = 'none';
    
    try {
        const result = await login(username, password);
        
        if (result.success) {
            // Redirecionar baseado no tipo de utilizador
            const userData = result.data;
            
            switch(userData.tipo) {
                case 'motorista':
                    window.location.href = 'motorista.html';
                    break;
                case 'admin':
                    window.location.href = 'empresa.html';
                    break;
                case 'super_admin':
                    window.location.href = 'super.html';
                    break;
                default:
                    throw new Error('Tipo de utilizador inválido');
            }
        } else {
            throw new Error(result.error || 'Erro ao fazer login');
        }
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.style.display = 'block';
        
        loginButton.disabled = false;
        loginButtonText.style.display = 'inline';
        loginSpinner.style.display = 'none';
    }
}

// Verificar se já está autenticado
function checkAuth() {
    const userData = JSON.parse(localStorage.getItem('tvde_user') || '{}');
    
    if (userData.token) {
        // Redirecionar para página apropriada se já estiver logado
        const currentPage = window.location.pathname.split('/').pop();
        
        if (currentPage === 'tvde-index.html' || currentPage === '') {
            switch(userData.tipo) {
                case 'motorista':
                    window.location.href = 'motorista.html';
                    break;
                case 'admin':
                    window.location.href = 'empresa.html';
                    break;
                case 'super_admin':
                    window.location.href = 'super.html';
                    break;
            }
        }
    }
}

// Executar verificação ao carregar
if (window.location.pathname.includes('tvde-index.html') || window.location.pathname === '/') {
    checkAuth();
}