/**
 * TVDE Portugal - Google Apps Script Backend
 * 
 * Este script cria uma API REST simples que interage com Google Sheets
 * para armazenar dados de motoristas, empresas, veículos, localizações e horas trabalhadas.
 * 
 * INSTRUÇÕES DE INSTALAÇÃO:
 * 1. Abra https://script.google.com/
 * 2. Crie um novo projeto
 * 3. Cole este código
 * 4. Vá em "Implantação" > "Nova implantação"
 * 5. Escolha tipo: "Aplicativo da Web"
 * 6. Execute como: "Eu"
 * 7. Quem tem acesso: "Qualquer pessoa"
 * 8. Copie a URL gerada e cole em /js/config.js
 */

// ID da planilha (será criada automaticamente)
const SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');

// Inicializar planilha
function initSpreadsheet() {
  let spreadsheet;
  
  if (!SPREADSHEET_ID) {
    // Criar nova planilha
    spreadsheet = SpreadsheetApp.create('TVDE Portugal - Database');
    PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', spreadsheet.getId());
  } else {
    spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  
  // Criar abas se não existirem
  createSheetIfNotExists(spreadsheet, 'empresas', ['empresa_id', 'nome', 'status', 'criado_em']);
  createSheetIfNotExists(spreadsheet, 'usuarios', ['user_id', 'empresa_id', 'nome', 'username', 'tipo', 'status', 'senha_hash', 'veiculo_id', 'criado_em']);
  createSheetIfNotExists(spreadsheet, 'veiculos', ['veiculo_id', 'empresa_id', 'matricula', 'modelo', 'status', 'criado_em']);
  createSheetIfNotExists(spreadsheet, 'horas_trabalhadas', ['id', 'user_id', 'empresa_id', 'entrada', 'saida', 'duracao', 'criado_em']);
  createSheetIfNotExists(spreadsheet, 'localizacao', ['id', 'user_id', 'empresa_id', 'latitude', 'longitude', 'timestamp', 'status']);
  
  return spreadsheet;
}

// Criar aba se não existir
function createSheetIfNotExists(spreadsheet, sheetName, headers) {
  let sheet = spreadsheet.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  
  return sheet;
}

// Função principal - recebe requisições HTTP
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    // Verificar token (exceto para login)
    if (action !== 'login' && !validateToken(data.token)) {
      return createResponse(false, 'Token inválido');
    }
    
    // Rotear ação
    switch(action) {
      case 'login':
        return handleLogin(data);
      case 'criarUsuario':
        return handleCreateUser(data);
      case 'criarEmpresa':
        return handleCreateEmpresa(data);
      case 'criarVeiculo':
        return handleCreateVeiculo(data);
      case 'salvarLocalizacao':
        return handleSaveLocation(data);
      case 'registrarEntrada':
        return handleRegistrarEntrada(data);
      case 'registrarSaida':
        return handleRegistrarSaida(data);
      case 'getMotoristas':
        return handleGetMotoristas(data);
      case 'getLocations':
        return handleGetLocations(data);
      case 'getHorasTrabalhadas':
        return handleGetHoras(data);
      case 'updateUserStatus':
        return handleUpdateUserStatus(data);
      default:
        return createResponse(false, 'Ação inválida');
    }
  } catch (error) {
    return createResponse(false, 'Erro: ' + error.message);
  }
}

// Função GET (para testes)
function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: 'ok',
      message: 'TVDE Portugal API ativa',
      version: '1.0.0'
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

// Criar resposta JSON
function createResponse(success, data, error = null) {
  const response = {
    success: success,
    data: data,
    error: error
  };
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

// Validar token
function validateToken(token) {
  if (!token) return false;
  
  // Verificar se token existe na planilha de sessões
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('tokens') || createSheetIfNotExists(spreadsheet, 'tokens', ['token', 'user_id', 'criado_em']);
  
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === token) {
      return true;
    }
  }
  
  return false;
}

// Login
function handleLogin(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('usuarios');
  const sheetData = sheet.getDataRange().getValues();
  
  for (let i = 1; i < sheetData.length; i++) {
    const row = sheetData[i];
    if (row[3] === data.username && row[6] === data.senha_hash) {
      // Criar token
      const token = 'token_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
      
      // Salvar token
      const tokenSheet = spreadsheet.getSheetByName('tokens') || createSheetIfNotExists(spreadsheet, 'tokens', ['token', 'user_id', 'criado_em']);
      tokenSheet.appendRow([token, row[0], new Date()]);
      
      return createResponse(true, {
        token: token,
        user_id: row[0],
        empresa_id: row[1],
        nome: row[2],
        tipo: row[4],
        veiculo_id: row[7]
      });
    }
  }
  
  return createResponse(false, null, 'Credenciais inválidas');
}

// Criar utilizador
function handleCreateUser(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('usuarios');
  
  const userId = 'user_' + new Date().getTime();
  
  sheet.appendRow([
    userId,
    data.empresa_id,
    data.nome,
    data.username,
    data.tipo,
    'ativo',
    data.senha_hash,
    data.veiculo_id || '',
    new Date()
  ]);
  
  return createResponse(true, { user_id: userId });
}

// Criar empresa
function handleCreateEmpresa(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('empresas');
  
  const empresaId = 'emp_' + new Date().getTime();
  
  sheet.appendRow([
    empresaId,
    data.nome,
    'ativa',
    new Date()
  ]);
  
  return createResponse(true, { empresa_id: empresaId });
}

// Criar veículo
function handleCreateVeiculo(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('veiculos');
  
  const veiculoId = 'vei_' + new Date().getTime();
  
  sheet.appendRow([
    veiculoId,
    data.empresa_id,
    data.matricula,
    data.modelo,
    'ativo',
    new Date()
  ]);
  
  return createResponse(true, { veiculo_id: veiculoId });
}

// Salvar localização
function handleSaveLocation(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('localizacao');
  
  const id = 'loc_' + new Date().getTime();
  
  sheet.appendRow([
    id,
    data.user_id,
    data.empresa_id,
    data.latitude,
    data.longitude,
    data.timestamp,
    data.status
  ]);
  
  return createResponse(true, { id: id });
}

// Registrar entrada
function handleRegistrarEntrada(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('horas_trabalhadas');
  
  const id = 'hora_' + new Date().getTime();
  
  sheet.appendRow([
    id,
    data.user_id,
    data.empresa_id,
    data.entrada,
    '', // saida vazia
    0,  // duracao 0
    new Date()
  ]);
  
  return createResponse(true, { id: id });
}

// Registrar saída
function handleRegistrarSaida(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('horas_trabalhadas');
  const sheetData = sheet.getDataRange().getValues();
  
  // Encontrar última entrada sem saída
  for (let i = sheetData.length - 1; i >= 1; i--) {
    const row = sheetData[i];
    if (row[1] === data.user_id && !row[4]) {
      // Atualizar saída e duração
      sheet.getRange(i + 1, 5).setValue(data.saida);
      sheet.getRange(i + 1, 6).setValue(data.duracao);
      return createResponse(true, { id: row[0] });
    }
  }
  
  return createResponse(false, null, 'Nenhuma entrada ativa encontrada');
}

// Obter motoristas
function handleGetMotoristas(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('usuarios');
  const sheetData = sheet.getDataRange().getValues();
  
  const motoristas = [];
  
  for (let i = 1; i < sheetData.length; i++) {
    const row = sheetData[i];
    if (row[4] === 'motorista' && row[1] === data.empresa_id) {
      motoristas.push({
        user_id: row[0],
        empresa_id: row[1],
        nome: row[2],
        username: row[3],
        tipo: row[4],
        status: row[5],
        veiculo_id: row[7]
      });
    }
  }
  
  return createResponse(true, motoristas);
}

// Obter localizações
function handleGetLocations(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('localizacao');
  const sheetData = sheet.getDataRange().getValues();
  
  const locations = {};
  
  // Obter apenas última localização de cada motorista
  for (let i = 1; i < sheetData.length; i++) {
    const row = sheetData[i];
    if (row[2] === data.empresa_id) {
      const userId = row[1];
      const timestamp = new Date(row[5]).getTime();
      
      if (!locations[userId] || new Date(locations[userId].timestamp).getTime() < timestamp) {
        locations[userId] = {
          user_id: row[1],
          empresa_id: row[2],
          latitude: row[3],
          longitude: row[4],
          timestamp: row[5],
          status: row[6]
        };
      }
    }
  }
  
  return createResponse(true, Object.values(locations));
}

// Obter horas trabalhadas
function handleGetHoras(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('horas_trabalhadas');
  const sheetData = sheet.getDataRange().getValues();
  
  const horas = [];
  
  for (let i = 1; i < sheetData.length; i++) {
    const row = sheetData[i];
    
    // Filtrar por empresa ou usuário se especificado
    if (data.empresa_id && row[2] !== data.empresa_id) continue;
    if (data.user_id && row[1] !== data.user_id) continue;
    
    horas.push({
      id: row[0],
      user_id: row[1],
      empresa_id: row[2],
      entrada: row[3],
      saida: row[4],
      duracao: row[5]
    });
  }
  
  return createResponse(true, horas);
}

// Atualizar status de utilizador
function handleUpdateUserStatus(data) {
  const spreadsheet = initSpreadsheet();
  const sheet = spreadsheet.getSheetByName('usuarios');
  const sheetData = sheet.getDataRange().getValues();
  
  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][0] === data.user_id) {
      sheet.getRange(i + 1, 6).setValue(data.status);
      return createResponse(true, { user_id: data.user_id });
    }
  }
  
  return createResponse(false, null, 'Utilizador não encontrado');
}

// Função para criar dados demo (executar manualmente uma vez)
function createDemoData() {
  const spreadsheet = initSpreadsheet();
  
  // Criar empresa demo
  const empresaSheet = spreadsheet.getSheetByName('empresas');
  empresaSheet.appendRow(['emp_demo', 'TVDE Lisboa Demo', 'ativa', new Date()]);
  
  // Criar super admin
  const userSheet = spreadsheet.getSheetByName('usuarios');
  userSheet.appendRow([
    'user_super',
    null,
    'Super Admin',
    'superadmin',
    'super_admin',
    'ativo',
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // admin123
    '',
    new Date()
  ]);
  
  // Criar admin empresa
  userSheet.appendRow([
    'user_admin',
    'emp_demo',
    'Admin Lisboa',
    'admin',
    'admin',
    'ativo',
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // admin123
    '',
    new Date()
  ]);
  
  Logger.log('Dados demo criados!');
}