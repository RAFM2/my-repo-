/**
 * Migration: Adicionar coluna role à tabela users
 * Este script adiciona suporte para roles (ADMIN, USER, GUEST)
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data/app.db');

function migrate() {
  console.log('🔧 Iniciando migração: Adicionar roles...');
  
  const db = new Database(DB_PATH);
  
  try {
    // Verificar se a coluna já existe
    const tableInfo = db.prepare("PRAGMA table_info(users)").all();
    const hasRoleColumn = tableInfo.some(col => col.name === 'role');
    
    if (hasRoleColumn) {
      console.log('✅ Coluna "role" já existe. Migração não necessária.');
      db.close();
      return;
    }

    // Adicionar coluna role com valor padrão 'USER'
    db.prepare(`
      ALTER TABLE users 
      ADD COLUMN role TEXT DEFAULT 'USER' CHECK(role IN ('ADMIN', 'USER', 'GUEST'))
    `).run();
    
    console.log('✅ Coluna "role" adicionada com sucesso');

    // Atualizar utilizador admin existente (se houver)
    const adminUser = db.prepare(`
      SELECT id FROM users 
      WHERE email = 'admin@pawa.com' OR username = 'admin'
      LIMIT 1
    `).get();

    if (adminUser) {
      db.prepare(`
        UPDATE users 
        SET role = 'ADMIN' 
        WHERE id = ?
      `).run(adminUser.id);
      
      console.log(`✅ Utilizador admin (ID: ${adminUser.id}) atualizado para role ADMIN`);
    }

    // Criar índice para melhorar performance de queries por role
    db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_users_role 
      ON users(role)
    `).run();
    
    console.log('✅ Índice criado para coluna role');

    // Mostrar estatísticas
    const stats = db.prepare(`
      SELECT role, COUNT(*) as count 
      FROM users 
      GROUP BY role
    `).all();
    
    console.log('\n📊 Estatísticas de roles:');
    stats.forEach(stat => {
      console.log(`   ${stat.role}: ${stat.count} utilizador(es)`);
    });

    db.close();
    console.log('\n✅ Migração concluída com sucesso!');
  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    db.close();
    process.exit(1);
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  migrate();
}

module.exports = { migrate };
