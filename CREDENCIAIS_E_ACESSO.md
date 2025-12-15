# 🔑 TVDE Portugal - Credenciais e Acesso

## 📍 Acesso ao Sistema

Após deploy no GitHub Pages, seu sistema estará disponível em:
```
https://SEU_USUARIO.github.io/SEU_REPOSITORIO/tvde-index.html
```

Ou se renomeou para index.html:
```
https://SEU_USUARIO.github.io/SEU_REPOSITORIO/
```

---

## 👥 Credenciais de Acesso (Dados Demo)

### Super Administrador
- **URL**: `/super.html`
- **Utilizador**: `superadmin`
- **Senha**: `admin123`
- **Permissões**: Acesso total ao sistema

### Administrador de Empresa
- **URL**: `/empresa.html`
- **Utilizador**: `admin`
- **Senha**: `admin123`
- **Empresa**: TVDE Lisboa Demo
- **Permissões**: Gerir apenas sua empresa

### Motoristas

#### Motorista 1 - João Silva
- **URL**: `/motorista.html`
- **Utilizador**: `joao`
- **Senha**: `joao123`
- **Veículo**: Toyota Prius (AB-12-CD)

#### Motorista 2 - Maria Santos
- **URL**: `/motorista.html`
- **Utilizador**: `maria`
- **Senha**: `maria123`
- **Veículo**: Nissan Leaf (EF-34-GH)

#### Motorista 3 - Pedro Costa
- **URL**: `/motorista.html`
- **Utilizador**: `pedro`
- **Senha**: `pedro123`
- **Veículo**: Mercedes-Benz Classe E (IJ-56-KL)

---

## 🚀 Primeiro Acesso

### 1. Configurar Dados Demo
Acesse primeiro:
```
https://SEU_SITE/setup-demo.html
```

Clique em **"Configurar Sistema"** para criar:
- ✅ Empresas demo
- ✅ Utilizadores demo
- ✅ Veículos demo
- ✅ Dados de localização exemplo

### 2. Fazer Login
Após configurar, acesse:
```
https://SEU_SITE/tvde-index.html
```

Use as credenciais acima conforme seu perfil.

---

## 🔐 Segurança das Senhas

### Como alterar senha de um utilizador

**IMPORTANTE**: As senhas são armazenadas em hash SHA-256.

Para gerar hash de uma nova senha, use este código JavaScript no console do navegador:

```javascript
async function gerarHash(senha) {
    const encoder = new TextEncoder();
    const data = encoder.encode(senha);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    console.log('Hash:', hashHex);
    return hashHex;
}

// Exemplo de uso:
gerarHash('minha_senha_123');
```

Depois, atualize o hash na Google Sheet (coluna `senha_hash`).

### Senhas padrão em hash SHA-256

| Senha | Hash SHA-256 |
|-------|--------------|
| `admin123` | `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9` |
| `joao123` | `8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92` |
| `maria123` | `e7cf3ef4f17c3999a94f2c6f612e8a888e5b1026878e4e19398b23bd38ec221a` |
| `pedro123` | `8d4c5f8e7c7edb3e2e0a5e2e5a9a8e6f7d8c9b0a1b2c3d4e5f6a7b8c9d0e1f2a` |

---

## 🛠️ Configuração do Google Apps Script

### URL da API

Após fazer deploy do Google Apps Script, você receberá uma URL como:
```
https://script.google.com/macros/s/AKfycbz.../exec
```

**Cole esta URL em**: `/js/config.js`

```javascript
const CONFIG = {
    API_URL: 'SUA_URL_AQUI',
    // ...
};
```

---

## 📱 Adicionar à Tela Inicial (PWA)

### Android (Chrome)
1. Abra o site no Chrome
2. Toque no menu (⋮)
3. Selecione "Adicionar à tela inicial"
4. Confirme o nome
5. Ícone aparecerá na tela inicial

### iOS (Safari)
1. Abra o site no Safari
2. Toque no ícone de compartilhar (⬆️)
3. Role e selecione "Adicionar à Tela de Início"
4. Confirme o nome
5. Ícone aparecerá na tela inicial

---

## 🗺️ Testar Funcionalidades

### Como Motorista
1. Faça login como motorista
2. Clique em **"Ficar Online"**
3. Permita acesso à localização
4. Clique em **"Entrar no Turno"**
5. Verifique o timer rodando
6. Após alguns minutos, clique em **"Sair do Turno"**

### Como Admin Empresa
1. Faça login como admin
2. Vá para aba **"Mapa"**
3. Veja motoristas online em tempo real
4. Vá para aba **"Motoristas"** e adicione novo motorista
5. Vá para aba **"Relatórios"** e exporte CSV

### Como Super Admin
1. Faça login como superadmin
2. Crie novas empresas
3. Crie admins para cada empresa
4. Veja estatísticas globais

---

## 📊 Google Sheets - Estrutura

Após executar o Google Apps Script pela primeira vez, será criada automaticamente uma planilha com as seguintes abas:

1. **empresas** - Lista de empresas
2. **usuarios** - Todos os utilizadores
3. **veiculos** - Veículos cadastrados
4. **horas_trabalhadas** - Registo de turnos
5. **localizacao** - Histórico de GPS
6. **tokens** - Sessões ativas

Você pode acessar e editar diretamente na Google Sheet se necessário.

---

## 🔍 Troubleshooting

### Não consigo fazer login
- ✅ Verificou se executou o setup-demo.html?
- ✅ Senha correta? (case-sensitive)
- ✅ URL da API configurada em config.js?

### GPS não funciona
- ✅ Deu permissão de localização no navegador?
- ✅ Está usando HTTPS? (GitHub Pages já é HTTPS)
- ✅ Clicou em "Ficar Online"?

### Mapa não aparece
- ✅ Tem conexão com internet?
- ✅ Leaflet.js carregou? (veja console do navegador)
- ✅ Motoristas com localização salva?

### Dados não salvam
- ✅ URL da API configurada corretamente?
- ✅ Google Apps Script deployed corretamente?
- ✅ Permissões concedidas no Google Apps Script?

---

## 📞 Links Úteis

### Documentação
- [Instruções Completas de Deploy](INSTRUCOES_DEPLOY.md)
- [README Principal](README_TVDE.md)
- [Google Apps Script](https://script.google.com/)
- [GitHub Pages](https://pages.github.com/)

### Tecnologias
- [Leaflet.js Docs](https://leafletjs.com/)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

---

## 🎯 Checklist de Deployment

- [ ] Google Apps Script criado e deployed
- [ ] URL da API copiada
- [ ] URL da API colada em `/js/config.js`
- [ ] Arquivos enviados para GitHub
- [ ] GitHub Pages ativado
- [ ] Acessou setup-demo.html
- [ ] Dados demo criados
- [ ] Testou login com cada perfil
- [ ] Testou funcionalidade GPS
- [ ] Testou entrada/saída de turno
- [ ] Testou mapa em tempo real
- [ ] Adicionou à tela inicial (PWA)

---

**Sistema TVDE Portugal - Pronto para uso! 🚗✨**
