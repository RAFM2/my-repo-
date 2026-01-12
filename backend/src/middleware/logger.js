/**
 * Sistema de Logs de Segurança
 * Registar todas as ações importantes e tentativas de acesso negado
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../data/app.db');

/**
 * Inicializar tabela de logs
 */
function initLogsTable() {
  const db = new Database(DB_PATH);
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS security_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      userId INTEGER,
      username TEXT,
      userRole TEXT,
      action TEXT NOT NULL,
      resource TEXT,
      path TEXT,
      method TEXT,
      ip TEXT,
      userAgent TEXT,
      success INTEGER DEFAULT 1,
      message TEXT,
      metadata TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON security_logs(timestamp);
    CREATE INDEX IF NOT EXISTS idx_logs_userId ON security_logs(userId);
    CREATE INDEX IF NOT EXISTS idx_logs_action ON security_logs(action);
    CREATE INDEX IF NOT EXISTS idx_logs_success ON security_logs(success);
  `);
  
  db.close();
  console.log('✅ Tabela de security_logs inicializada');
}

/**
 * Guardar log de segurança
 */
function saveSecurityLog(logData) {
  const db = new Database(DB_PATH);
  
  try {
    const stmt = db.prepare(`
      INSERT INTO security_logs (
        timestamp, userId, username, userRole, action, 
        resource, path, method, ip, userAgent, success, message, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      logData.timestamp || new Date().toISOString(),
      logData.userId || null,
      logData.username || null,
      logData.userRole || null,
      logData.action,
      logData.resource || null,
      logData.path || null,
      logData.method || null,
      logData.ip || null,
      logData.userAgent || null,
      logData.success !== false ? 1 : 0,
      logData.message || null,
      logData.metadata ? JSON.stringify(logData.metadata) : null
    );
    
    db.close();
  } catch (error) {
    console.error('Erro ao guardar log:', error);
    db.close();
  }
}

/**
 * Obter logs com filtros
 */
function getLogs(filters = {}) {
  const db = new Database(DB_PATH);
  
  let query = 'SELECT * FROM security_logs WHERE 1=1';
  const params = [];
  
  if (filters.userId) {
    query += ' AND userId = ?';
    params.push(filters.userId);
  }
  
  if (filters.action) {
    query += ' AND action = ?';
    params.push(filters.action);
  }
  
  if (filters.success !== undefined) {
    query += ' AND success = ?';
    params.push(filters.success ? 1 : 0);
  }
  
  if (filters.startDate) {
    query += ' AND timestamp >= ?';
    params.push(filters.startDate);
  }
  
  if (filters.endDate) {
    query += ' AND timestamp <= ?';
    params.push(filters.endDate);
  }
  
  query += ' ORDER BY timestamp DESC LIMIT ?';
  params.push(filters.limit || 100);
  
  const logs = db.prepare(query).all(...params);
  db.close();
  
  return logs.map(log => ({
    ...log,
    metadata: log.metadata ? JSON.parse(log.metadata) : null,
    success: log.success === 1
  }));
}

/**
 * Obter estatísticas de logs
 */
function getLogsStats(days = 7) {
  const db = new Database(DB_PATH);
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const stats = db.prepare(`
    SELECT 
      action,
      COUNT(*) as count,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failures
    FROM security_logs
    WHERE timestamp >= ?
    GROUP BY action
    ORDER BY count DESC
  `).all(startDate.toISOString());
  
  db.close();
  
  return stats;
}

/**
 * Middleware para logging automático
 */
function loggingMiddleware(req, res, next) {
  const originalSend = res.send;
  const startTime = Date.now();
  
  res.send = function(data) {
    const duration = Date.now() - startTime;
    
    // Registar ações importantes
    const importantActions = ['POST', 'PUT', 'DELETE'];
    const isImportant = importantActions.includes(req.method);
    const isAdminRoute = req.path.startsWith('/admin');
    
    if ((isImportant || isAdminRoute) && req.user) {
      const logData = {
        timestamp: new Date().toISOString(),
        userId: req.user.id,
        username: req.user.username || req.user.email,
        userRole: req.user.role,
        action: `${req.method}_${req.path.split('/')[1]}`,
        resource: req.path,
        path: req.path,
        method: req.method,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
        success: res.statusCode < 400,
        metadata: { duration, statusCode: res.statusCode }
      };
      
      saveSecurityLog(logData);
    }
    
    return originalSend.call(this, data);
  };
  
  next();
}

module.exports = {
  initLogsTable,
  saveSecurityLog,
  getLogs,
  getLogsStats,
  loggingMiddleware
};
