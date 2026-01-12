#!/usr/bin/env node

/**
 * Script de Backup Automático
 * Realiza backup diário do banco de dados SQLite
 * Pode ser agendado com cron ou Task Scheduler
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawn } = require('child_process');

const DB_PATH = path.join(__dirname, '../data/app.db');
const BACKUP_DIR = path.join(__dirname, '../backups');
const MAX_BACKUPS = 30; // Guardar últimas 30 cópias
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const BACKUP_FILE = path.join(BACKUP_DIR, `app-${TIMESTAMP}.db.gz`);

/**
 * Criar diretório de backups se não existir
 */
function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    console.log(`✅ Diretório criado: ${BACKUP_DIR}`);
  }
}

/**
 * Realizar backup do banco de dados
 */
function performBackup() {
  console.log(`⏳ Iniciando backup de ${DB_PATH}...`);

  // Verificar se arquivo existe
  if (!fs.existsSync(DB_PATH)) {
    console.error(`❌ Arquivo não encontrado: ${DB_PATH}`);
    process.exit(1);
  }

  // Usar sqlite3 para fazer dump e comprimir
  const dbDump = spawn('sqlite3', [DB_PATH, '.dump']);
  const gzip = zlib.createGzip();
  const writeStream = fs.createWriteStream(BACKUP_FILE);

  let dumped = false;

  dbDump.stdout.on('data', (data) => {
    dumped = true;
    gzip.write(data);
  });

  dbDump.stderr.on('data', (data) => {
    console.error(`Erro do sqlite3: ${data}`);
  });

  dbDump.on('close', (code) => {
    if (code === 0) {
      gzip.end();
      console.log(`✅ Dump do banco de dados concluído`);
    } else if (!dumped) {
      // Se o comando falhou, tentar cópia direta do arquivo
      console.log(`⚠️ Usando cópia direta do arquivo...`);
      const readStream = fs.createReadStream(DB_PATH);
      readStream.pipe(gzip).pipe(writeStream);
    } else {
      console.error(`❌ Erro ao fazer dump do banco de dados (código: ${code})`);
      process.exit(1);
    }
  });

  gzip.on('finish', () => {
    const stats = fs.statSync(BACKUP_FILE);
    console.log(`✅ Backup criado: ${path.basename(BACKUP_FILE)} (${formatBytes(stats.size)})`);
    
    // Limpar backups antigos
    cleanupOldBackups();
    
    // Criar relatório
    createBackupReport();
  });

  writeStream.on('error', (err) => {
    console.error(`❌ Erro ao escrever arquivo: ${err}`);
    process.exit(1);
  });
}

/**
 * Eliminar backups antigos (manter apenas os últimos MAX_BACKUPS)
 */
function cleanupOldBackups() {
  console.log(`🧹 Limpando backups antigos...`);

  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('app-') && f.endsWith('.db.gz'))
      .sort()
      .reverse();

    if (files.length > MAX_BACKUPS) {
      const filesToDelete = files.slice(MAX_BACKUPS);
      
      filesToDelete.forEach(file => {
        const filepath = path.join(BACKUP_DIR, file);
        fs.unlinkSync(filepath);
        console.log(`🗑️  Eliminado: ${file}`);
      });

      console.log(`✅ ${filesToDelete.length} backups antigos removidos`);
    } else {
      console.log(`✅ Nenhum backup antigo para remover (${files.length}/${MAX_BACKUPS})`);
    }
  } catch (error) {
    console.error(`❌ Erro ao limpar backups: ${error}`);
  }
}

/**
 * Criar relatório de backup
 */
function createBackupReport() {
  try {
    const reportFile = path.join(BACKUP_DIR, 'backup-report.json');
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('app-') && f.endsWith('.db.gz'))
      .sort()
      .reverse();

    const report = {
      lastBackup: new Date().toISOString(),
      backupsCount: files.length,
      backups: files.map(file => {
        const filepath = path.join(BACKUP_DIR, file);
        const stats = fs.statSync(filepath);
        return {
          filename: file,
          size: stats.size,
          date: stats.mtime.toISOString(),
        };
      }),
      maxRetention: MAX_BACKUPS,
    };

    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
    console.log(`📊 Relatório criado: ${reportFile}`);
  } catch (error) {
    console.error(`❌ Erro ao criar relatório: ${error}`);
  }
}

/**
 * Restaurar backup
 */
function restoreBackup(backupFile) {
  console.log(`⏳ Restaurando backup: ${backupFile}...`);

  try {
    const inputPath = path.join(BACKUP_DIR, backupFile);
    
    if (!fs.existsSync(inputPath)) {
      console.error(`❌ Arquivo de backup não encontrado: ${inputPath}`);
      process.exit(1);
    }

    // Criar backup do arquivo atual (antes de restaurar)
    if (fs.existsSync(DB_PATH)) {
      const currentBackup = path.join(BACKUP_DIR, `app-restore-backup-${TIMESTAMP}.db`);
      fs.copyFileSync(DB_PATH, currentBackup);
      console.log(`📦 Backup do arquivo atual: ${path.basename(currentBackup)}`);
    }

    // Restaurar arquivo
    const gunzip = zlib.createGunzip();
    const writeStream = fs.createWriteStream(DB_PATH);
    const readStream = fs.createReadStream(inputPath);

    readStream
      .pipe(gunzip)
      .pipe(writeStream);

    writeStream.on('finish', () => {
      console.log(`✅ Backup restaurado com sucesso para: ${DB_PATH}`);
    });

    writeStream.on('error', (err) => {
      console.error(`❌ Erro ao restaurar: ${err}`);
      process.exit(1);
    });
  } catch (error) {
    console.error(`❌ Erro ao restaurar backup: ${error}`);
    process.exit(1);
  }
}

/**
 * Listar backups disponíveis
 */
function listBackups() {
  try {
    console.log(`\n📁 Backups disponíveis em: ${BACKUP_DIR}\n`);
    
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('app-') && f.endsWith('.db.gz'))
      .sort()
      .reverse();

    if (files.length === 0) {
      console.log('Nenhum backup encontrado');
      return;
    }

    console.log('Filename | Data | Tamanho');
    console.log('---------|------|--------');

    files.forEach(file => {
      const filepath = path.join(BACKUP_DIR, file);
      const stats = fs.statSync(filepath);
      const date = stats.mtime.toLocaleDateString('pt-PT');
      const size = formatBytes(stats.size);
      console.log(`${file} | ${date} | ${size}`);
    });

    console.log('');
  } catch (error) {
    console.error(`❌ Erro ao listar backups: ${error}`);
  }
}

/**
 * Formatar bytes para tamanho legível
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Exibir ajuda
 */
function showHelp() {
  console.log(`
📦 Script de Backup da Base de Dados PAWA

Uso: node backup.js [comando]

Comandos:
  backup      Executar backup agora (padrão)
  restore     Restaurar um backup
  list        Listar backups disponíveis
  help        Mostrar esta mensagem

Exemplos:
  node backup.js backup
  node backup.js list
  node backup.js restore app-2026-01-12T10-30-45.db.gz

Agendamento (Cron Linux/Mac):
  # Todos os dias às 2:00 AM
  0 2 * * * cd /caminho/backend && node backup.js backup

Agendamento (Windows Task Scheduler):
  1. Abrir Task Scheduler
  2. Criar Nova Tarefa
  3. Ação: node.exe
  4. Argumentos: C:\\caminho\\backend\\backup.js
  5. Repetição: Diariamente às 2:00 AM
  `);
}

// Main
const command = process.argv[2] || 'backup';

ensureBackupDir();

switch (command.toLowerCase()) {
  case 'backup':
    performBackup();
    break;
  case 'restore':
    const backupFile = process.argv[3];
    if (!backupFile) {
      console.error('❌ Arquivo de backup não especificado');
      console.log('Uso: node backup.js restore <filename>');
      listBackups();
      process.exit(1);
    }
    restoreBackup(backupFile);
    break;
  case 'list':
    listBackups();
    break;
  case 'help':
  case '-h':
  case '--help':
    showHelp();
    break;
  default:
    console.error(`❌ Comando desconhecido: ${command}`);
    showHelp();
    process.exit(1);
}
