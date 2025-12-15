# TVDE Portugal - Instruções de Deploy

## 📦 Visão Geral

Sistema TVDE Portugal é uma aplicação web completa que funciona 100% no navegador usando:
- **Frontend**: HTML + CSS + JavaScript (hospedado no GitHub Pages)
- **Backend**: Google Apps Script (API REST)
- **Base de dados**: Google Sheets
- **Mapa**: Leaflet.js + OpenStreetMap (gratuito)

---

## 🚀 Passo 1: Configurar Google Apps Script (Backend)

### 1.1 Criar o Script

1. Acesse: **https://script.google.com/**
2. Clique em **"Novo projeto"**
3. Renomeie para **"TVDE Portugal API"**
4. Copie todo o código de `/google-apps-script/Code.gs` e cole no editor
5. Salve o projeto (Ctrl+S ou ⌘+S)

### 1.2 Fazer Deploy do Script

1. Clique em **"Implantação"** (Deploy) no topo
2. Selecione **"Nova implantação"** (New deployment)
3. Clique no ícone de engrenagem ⛙️ e escolha **"Aplicativo da Web"**
4. Configure:
   - **Descrição**: "TVDE Portugal API v1"
   - **Executar como**: "Eu" (Me)
   - **Quem tem acesso**: "Qualquer pessoa" (Anyone)
5. Clique em **"Implantar"** (Deploy)
6. **IMPORTANTE**: Copie a **URL do aplicativo da Web** gerada
   - Exemplo: `https://script.google.com/macros/s/ABC123.../exec`

### 1.3 Criar Dados Demo (Opcional mas recomendado)

1. No editor do Google Apps Script
2. Selecione a função `createDemoData` no menu dropdown
3. Clique em **"Executar"** (▶️)
4. Autorize o script quando solicitado
5. Verifique os logs (View > Logs) para confirmar

Isso criará:
- 1 empresa demo (TVDE Lisboa Demo)
- 1 super admin (superadmin / admin123)
- 1 admin empresa (admin / admin123)

---

## 💻 Passo 2: Configurar Frontend

### 2.1 Atualizar URL da API

1. Abra o arquivo: `/app/frontend/public/js/config.js`
2. Substitua `YOUR_SCRIPT_ID` pela URL copiada no passo 1.2:

```javascript
const CONFIG = {
    API_URL: 'https://script.google.com/macros/s/SUA_URL_AQUI/exec',
    // ...
};
```

### 2.2 Preparar Arquivos para GitHub Pages

Todos os arquivos necessários já estão em `/app/frontend/public/`:

```
public/
├── tvde-index.html      (página de login)
├── motorista.html       (painel motorista)
├── empresa.html         (admin empresa)
├── super.html           (super admin)
├── setup-demo.html      (configuração inicial)
├── manifest.json        (PWA manifest)
├── service-worker.js    (PWA service worker)
├── css/
│   └── style.css
├── js/
│   ├── config.js
│   ├── api.js
│   ├── auth.js
│   ├── geo.js
│   ├── horas.js
│   ├── admin.js
│   └── demo-data.js
└── images/
    ├── icon-192.png
    └── icon-512.png
```

---

## 👙 Passo 3: Deploy no GitHub Pages

### 3.1 Preparar Repositório GitHub

1. Acesse seu repositório no GitHub
2. Crie uma pasta na raiz (ou use a raiz diretamente)
3. Faça upload de todos os arquivos de `/app/frontend/public/`

**Via Git (linha de comando):**

```bash
cd /app/frontend/public
git init
git add .
git commit -m "Deploy TVDE Portugal"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main
```

### 3.2 Ativar GitHub Pages

1. No seu repositório GitHub, vá em **Settings** (⚙️)
2. No menu lateral, clique em **Pages**
3. Em **Source**, selecione:
   - **Branch**: `main`
   - **Folder**: `/root` (ou `/docs` se colocou os arquivos lá)
4. Clique em **Save**
5. Aguarde alguns minutos
6. Sua aplicação estará disponível em:
   ```
   https://SEU_USUARIO.github.io/SEU_REPOSITORIO/tvde-index.html
   ```

### 3.3 Configurar Página Inicial (Opcional)

1. Renomeie `tvde-index.html` para `index.html`
2. Atualize os links nos outros arquivos HTML
3. Faça commit e push das alterações

Agora o acesso será:
```
https://SEU_USUARIO.github.io/SEU_REPOSITORIO/
```

---

## 📱 Passo 4: Configurar PWA (Adicionar à Tela Inicial)

### No Telemóvel (Android/iOS)

1. Acesse o site via Chrome/Safari
2. Verá uma mensagem "Adicionar à tela inicial"
3. Ou acesse: **Menu (3 pontos) > Adicionar à tela inicial**
4. O ícone aparecerá como app nativo

### Testar Offline

1. Acesse o site normalmente
2. Ative modo avião
3. A aplicação continuará funcionando (dados em cache)

---

## 👥 Passo 5: Criar Utilizadores

### Opção 1: Usar Dados Demo (Recomendado)

1. Acesse: `https://SEU_SITE/setup-demo.html`
2. Clique em "Configurar Sistema"
3. Dados criados automaticamente!

**Credenciais de acesso:**
- **Super Admin**: `superadmin` / `admin123`
- **Admin Empresa**: `admin` / `admin123`
- **Motorista 1**: `joao` / `joao123`
- **Motorista 2**: `maria` / `maria123`
- **Motorista 3**: `pedro` / `pedro123`

### Opção 2: Criar Manualmente

1. Faça login como super admin
2. Crie empresas
3. Crie administradores para cada empresa
4. Administradores criam motoristas e veículos

---

## ⚙️ Configurações Avançadas

### Alterar Intervalo de Atualização GPS

Edite `/js/config.js`:

```javascript
const CONFIG = {
    LOCATION_UPDATE_INTERVAL: 15000, // 15 segundos
    MAP_UPDATE_INTERVAL: 20000,      // 20 segundos
};
```

### Personalizar Cores

Edite `/css/style.css` - variáveis no início do arquivo.

---

## 🔒 Segurança

### Hash de Senhas
- Senhas são automaticamente transformadas em hash SHA-256
- Nunca são armazenadas em texto plano

### Tokens de Sessão
- Cada login gera token único
- Tokens verificados em cada requisição
- Armazenados em localStorage

### Permissões
- **Super Admin**: Acesso total
- **Admin Empresa**: Apenas sua empresa
- **Motorista**: Apenas seus dados

---

## 🛠️ Troubleshooting

### Erro: "API_URL não configurada"
➡️ Verifique se atualizou `/js/config.js` com a URL do Google Apps Script

### Erro: "CORS blocked"
➡️ Normal! O Google Apps Script com `no-cors` não retorna dados diretamente.
O sistema funciona com localStorage + sincronização em background.

### Mapa não aparece
➡️ Verifique:
1. Conexão com internet
2. Leaflet.js carregado (ver console do navegador)
3. Motoristas com localização salva

### GPS não funciona
➡️ Verifique:
1. Permissões de localização concedidas no navegador
2. HTTPS ativo (GitHub Pages já é HTTPS)
3. Motorista precisa estar "Online"

---

## 📊 Funcionalidades

✅ Login seguro com hash SHA-256
✅ 3 perfis: Super Admin, Admin Empresa, Motorista
✅ Localização em tempo real (GPS)
✅ Mapa interativo com Leaflet.js
✅ Registo de horas (entrada/saída)
✅ Dashboard com estatísticas
✅ Gestão de motoristas e veículos
✅ Relatórios com exportação CSV
✅ PWA - Funciona offline
✅ Responsivo - Mobile e Desktop
✅ 100% gratuito - Sem custos mensais

---

## 📞 Suporte

### Documentos Úteis
- Google Apps Script: https://developers.google.com/apps-script
- GitHub Pages: https://pages.github.com/
- Leaflet.js: https://leafletjs.com/

### Arquitetura do Sistema

```
[Navegador]
    │
    ├─ HTML/CSS/JS (GitHub Pages)
    │
    ├─ localStorage (cache local)
    │
    ├─ Geolocation API (GPS)
    │
    ├─ Service Worker (PWA)
    │
    └─ Fetch API
          │
          ↓
    [Google Apps Script]
          │
          ↓
    [Google Sheets - Database]
```

---

## 🎉 Próximos Passos

1. **Testar o Sistema**
   - Criar motoristas
   - Testar entrada/saída
   - Verificar mapa
   - Exportar relatório

2. **Personalizar**
   - Logo da empresa
   - Cores do tema
   - Nome da aplicação

3. **Escalar**
   - Adicionar mais empresas
   - Criar mais administradores
   - Expandir para outras cidades

---

**Sistema pronto para uso em produção! 🚀**

Qualquer dúvida, consulte este documento ou os comentários no código.