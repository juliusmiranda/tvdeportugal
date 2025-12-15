# 🚗 TVDE Portugal - Sistema de Gestão de Motoristas

## 📜 Descrição

Sistema web completo, moderno e funcional para gestão de motoristas TVDE organizados por empresas/grupos de trabalho.

**Características principais:**
- ✅ 100% via navegador (mobile e desktop)
- ✅ Sem APK, sem apps nativas
- ✅ Sem servidores pagos
- ✅ Progressive Web App (PWA)
- ✅ Base de dados em Google Sheets
- ✅ Backend em Google Apps Script
- ✅ Frontend em HTML + CSS + JavaScript puro
- ✅ Mapa em tempo real com Leaflet.js + OpenStreetMap

---

## 🎯 Funcionalidades

### 🔐 Autenticação
- Login seguro com hash SHA-256
- Sessões mantidas via localStorage
- Três perfis de acesso:
  - **Super Admin**: Gestão total do sistema
  - **Admin Empresa**: Gestão da sua empresa
  - **Motorista**: Painel individual

### 🌍 Localização em Tempo Real
- GPS automático via navigator.geolocation
- Atualização a cada 15 segundos
- Visualização no mapa com:
  - Status online/offline
  - Nome do motorista
  - Veículo associado
  - Hora da última atualização

### ⏱️ Registo de Horas
- Botão "Entrar" (início de turno)
- Botão "Sair" (fim de turno)
- Cálculo automático de:
  - Horas diárias
  - Total mensal
- Timer em tempo real durante o turno

### 🚗 Gestão de Veículos
- Cadastro de veículos por empresa
- Associação motorista-veículo
- Exibição no mapa

### 📊 Painel Administrativo
- Dashboard com estatísticas:
  - Motoristas online
  - Total de horas do dia
  - Total do mês
- Relatórios filtráveis por:
  - Motorista
  - Data
- Exportação CSV

### 📱 PWA (Progressive Web App)
- "Adicionar à tela inicial"
- Funciona offline
- Icone de app nativo
- Cache inteligente

---

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica
- **CSS3**: Design moderno com:
  - Gradientes sutis
  - Backdrop filters (glass-morphism)
  - Animações suaves
  - Layout responsivo (mobile-first)
- **JavaScript ES6+**: Lógica da aplicação
- **Leaflet.js**: Mapa interativo
- **OpenStreetMap**: Tiles de mapa gratuitos
- **Web Crypto API**: Hash de senhas
- **Geolocation API**: GPS
- **Service Workers**: PWA e cache

### Backend
- **Google Apps Script**: API REST
- **Google Sheets**: Base de dados

### Hospedagem
- **GitHub Pages**: Frontend (gratuito)
- **Google Apps Script**: Backend (gratuito)

---

## 📋 Estrutura do Projeto

```
/app/
├── frontend/public/
│   ├── tvde-index.html      # Login
│   ├── motorista.html       # Painel motorista
│   ├── empresa.html         # Admin empresa
│   ├── super.html           # Super admin
│   ├── setup-demo.html      # Setup inicial
│   ├── manifest.json        # PWA manifest
│   ├── service-worker.js    # Service worker
│   ├── css/
│   │   └── style.css          # Estilos globais
│   ├── js/
│   │   ├── config.js          # Configurações
│   │   ├── api.js             # Comunicação API
│   │   ├── auth.js            # Autenticação
│   │   ├── geo.js             # Geolocalização
│   │   ├── horas.js           # Horas trabalhadas
│   │   ├── admin.js           # Painel admin
│   │   └── demo-data.js       # Dados demo
│   └── images/
│       ├── icon-192.png       # Ícone PWA
│       └── icon-512.png       # Ícone PWA
│
├── google-apps-script/
│   └── Code.gs              # Backend API
│
├── INSTRUCOES_DEPLOY.md   # Instruções completas
└── README_TVDE.md         # Este arquivo
```

---

## 🚀 Quick Start

### 1. Configurar Backend (5 minutos)

1. Acesse https://script.google.com/
2. Crie novo projeto
3. Cole o código de `/google-apps-script/Code.gs`
4. Deploy como "Aplicativo da Web"
5. Copie a URL gerada

### 2. Configurar Frontend (2 minutos)

1. Edite `/frontend/public/js/config.js`
2. Cole a URL do passo 1
3. Salve o arquivo

### 3. Deploy GitHub Pages (3 minutos)

1. Faça upload dos arquivos de `/frontend/public/` para seu repositório
2. Ative GitHub Pages nas Settings
3. Acesse a URL gerada

### 4. Configurar Dados Demo (1 minuto)

1. Acesse `SEU_SITE/setup-demo.html`
2. Clique em "Configurar Sistema"
3. Pronto! 🎉

**Total: ~10 minutos**

---

## 👥 Utilizadores Demo

Após executar o setup demo:

| Perfil | Utilizador | Senha |
|--------|-----------|--------|
| Super Admin | `superadmin` | `admin123` |
| Admin Empresa | `admin` | `admin123` |
| Motorista 1 | `joao` | `joao123` |
| Motorista 2 | `maria` | `maria123` |
| Motorista 3 | `pedro` | `pedro123` |

---

## 📊 Base de Dados (Google Sheets)

### Estrutura das Abas

#### `empresas`
| Campo | Tipo | Descrição |
|-------|------|-------------|
| empresa_id | String | ID único |
| nome | String | Nome da empresa |
| status | String | ativa/bloqueada |
| criado_em | Date | Data de criação |

#### `usuarios`
| Campo | Tipo | Descrição |
|-------|------|-------------|
| user_id | String | ID único |
| empresa_id | String | ID da empresa |
| nome | String | Nome completo |
| username | String | Utilizador |
| tipo | String | super_admin/admin/motorista |
| status | String | ativo/bloqueado |
| senha_hash | String | Hash SHA-256 |
| veiculo_id | String | ID do veículo |
| criado_em | Date | Data de criação |

#### `veiculos`
| Campo | Tipo | Descrição |
|-------|------|-------------|
| veiculo_id | String | ID único |
| empresa_id | String | ID da empresa |
| matricula | String | Matrícula |
| modelo | String | Modelo do veículo |
| status | String | ativo/inativo |
| criado_em | Date | Data de criação |

#### `horas_trabalhadas`
| Campo | Tipo | Descrição |
|-------|------|-------------|
| id | String | ID único |
| user_id | String | ID do motorista |
| empresa_id | String | ID da empresa |
| entrada | DateTime | Hora de entrada |
| saida | DateTime | Hora de saída |
| duracao | Number | Duração em segundos |
| criado_em | Date | Data de criação |

#### `localizacao`
| Campo | Tipo | Descrição |
|-------|------|-------------|
| id | String | ID único |
| user_id | String | ID do motorista |
| empresa_id | String | ID da empresa |
| latitude | Number | Latitude GPS |
| longitude | Number | Longitude GPS |
| timestamp | DateTime | Data/hora |
| status | String | online/offline |

---

## 📝 Documentação Completa

Para instruções detalhadas de deploy e configuração, consulte:

**📄 [INSTRUCOES_DEPLOY.md](INSTRUCOES_DEPLOY.md)**

Incluindo:
- Deploy passo a passo
- Configurações avançadas
- Troubleshooting
- Segurança
- Personalização

---

## 🎨 Design

### Paleta de Cores
- **Primária**: Azul (#3b82f6)
- **Background**: Gradiente escuro (#0f0f1e → #1a1a2e → #16213e)
- **Sucesso**: Verde (#10b981)
- **Perigo**: Vermelho (#ef4444)
- **Texto**: Cinza claro (#e4e4e7)

### Tipografia
- **Fonte**: Work Sans
- **Pesos**: 400, 500, 600, 700

### UI/UX
- Design moderno com glass-morphism
- Animações suaves
- Botões grandes para uso em condução
- Layout responsivo (mobile-first)
- Modo escuro por padrão

---

## 🔒 Segurança

### Autenticação
- Senhas em hash SHA-256
- Tokens de sessão únicos
- Validação em cada requisição

### Autorização
- Verificação de perfil
- Bloqueio automático ao alterar status
- Separação de dados por empresa

### Dados
- Armazenamento em Google Sheets (privado)
- Acesso via Google Apps Script (controlado)
- HTTPS obrigatório (GitHub Pages)

---

## 🔧 Manutenção

### Atualizar Código
1. Edite os arquivos localmente
2. Faça commit e push para GitHub
3. GitHub Pages atualiza automaticamente

### Backup de Dados
1. Acesse a Google Sheet
2. File > Download > Excel ou CSV
3. Guarde em local seguro

### Restaurar Dados
1. Acesse a Google Sheet
2. File > Import
3. Selecione o arquivo de backup

---

## 💰 Custos

**TOTAL: €0,00/mês** 🎉

| Serviço | Custo |
|---------|-------|
| GitHub Pages | Gratuito |
| Google Apps Script | Gratuito |
| Google Sheets | Gratuito (15GB) |
| OpenStreetMap | Gratuito |
| Leaflet.js | Gratuito (open source) |

**Limites gratuitos:**
- Google Sheets: 10 milhões de células
- Google Apps Script: 20.000 execuções/dia
- GitHub Pages: 100GB bandwidth/mês

---

## 🚀 Próximas Funcionalidades (Sugestões)

- [ ] Notificações push
- [ ] Integração WhatsApp/Telegram
- [ ] Histórico de rotas
- [ ] Dashboard de ganhos
- [ ] Modo claro/escuro toggle
- [ ] Multi-idioma (PT, EN, ES)
- [ ] Relatórios PDF
- [ ] Gráficos avançados

---

## 👏 Créditos

- **OpenStreetMap**: Dados de mapa
- **Leaflet.js**: Biblioteca de mapas
- **Google**: Apps Script + Sheets
- **Work Sans**: Fonte tipográfica

---

## 💬 Suporte

Para dúvidas ou problemas:
1. Consulte [INSTRUCOES_DEPLOY.md](INSTRUCOES_DEPLOY.md)
2. Verifique os comentários no código
3. Revise a seção Troubleshooting

---

**Sistema desenvolvido para empresas TVDE em Portugal 🇵🇹**

**Versão**: 1.0.0  
**Status**: Pronto para produção ✅
