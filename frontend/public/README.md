# 🚗 TVDE Portugal - Sistema de Gestão de Motoristas

## 🎯 Início Rápido

### 1️⃣ Primeiro Acesso - Configurar Dados Demo
Acesse: **`setup-demo.html`**

Clique em "Configurar Sistema" para criar dados de demonstração.

### 2️⃣ Fazer Login
Acesse: **`tvde-index.html`**

**Credenciais:**
- Super Admin: `superadmin` / `admin123`
- Admin Empresa: `admin` / `admin123`  
- Motorista: `joao` / `joao123`

---

## 📱 Páginas Disponíveis

| Página | Descrição | Acesso |
|--------|-----------|--------|
| `tvde-index.html` | Login | Todos |
| `setup-demo.html` | Configuração inicial | Primeira vez |
| `motorista.html` | Painel Motorista | Motoristas |
| `empresa.html` | Painel Admin Empresa | Admins |
| `super.html` | Painel Super Admin | Super Admin |

---

## ⚙️ Configuração Necessária

Antes de fazer deploy, edite **`/js/config.js`** e atualize:

```javascript
const CONFIG = {
    API_URL: 'SUA_URL_DO_GOOGLE_APPS_SCRIPT_AQUI',
    // ...
};
```

---

## 🚀 Deploy

### GitHub Pages
1. Faça upload de todos os arquivos desta pasta
2. Ative GitHub Pages no repositório
3. Acesse a URL gerada

### Google Apps Script
1. Copie o código de `/google-apps-script/Code.gs`
2. Crie novo projeto em https://script.google.com/
3. Cole o código e faça deploy
4. Copie a URL e atualize `config.js`

---

## 📚 Documentação Completa

Consulte os arquivos na raiz do projeto:

- **`INSTRUCOES_DEPLOY.md`** - Guia completo de deploy
- **`CREDENCIAIS_E_ACESSO.md`** - Credenciais e acesso
- **`README_TVDE.md`** - Documentação técnica
- **`RESUMO_PROJETO.md`** - Visão geral do projeto

---

## ✨ Funcionalidades

✅ Login seguro com hash SHA-256  
✅ Geolocalização em tempo real (GPS)  
✅ Mapa interativo com Leaflet.js  
✅ Registo de horas trabalhadas  
✅ Dashboard com estatísticas  
✅ Gestão de motoristas e veículos  
✅ Relatórios com exportação CSV  
✅ PWA - Funciona offline  
✅ Responsivo - Mobile e Desktop  

---

## 🆘 Suporte

Problemas? Consulte **`INSTRUCOES_DEPLOY.md`** seção Troubleshooting.

---

**Sistema 100% gratuito e funcional! 🇵🇹**
