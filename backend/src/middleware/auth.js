/**
 * Middleware de autenticação JWT e controle de acesso por roles
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

// Definição de roles
const UserRole = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  GUEST: 'GUEST'
};

/**
 * Middleware para verificar token JWT
 */
function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const token = authHeader.substring(7);

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ error: 'Token inválido' });
      }

      req.user = decoded;
      next();
    });
  } catch (error) {
    console.error('Erro no middleware de autenticação:', error);
    res.status(500).json({ error: 'Erro de autenticação' });
  }
}

/**
 * Middleware para verificar role do utilizador
 * @param {string|string[]} allowedRoles - Role(s) permitido(s)
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Autenticação necessária' });
      }

      const userRole = req.user.role || UserRole.GUEST;
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

      if (!roles.includes(userRole)) {
        logAccessDenied(req.user, req.path, userRole, roles);
        return res.status(403).json({ 
          error: 'Acesso negado',
          message: `Esta ação requer permissões de: ${roles.join(' ou ')}` 
        });
      }

      next();
    } catch (error) {
      console.error('Erro no middleware de role:', error);
      res.status(500).json({ error: 'Erro de autorização' });
    }
  };
}

/**
 * Middleware para permitir apenas ADMIN
 */
function requireAdmin(req, res, next) {
  return requireRole(UserRole.ADMIN)(req, res, next);
}

/**
 * Middleware para permitir USER ou ADMIN
 */
function requireUser(req, res, next) {
  return requireRole([UserRole.USER, UserRole.ADMIN])(req, res, next);
}

/**
 * Middleware para verificar se o utilizador pode aceder a um recurso específico
 * @param {string} resourceField - Campo do recurso (ex: 'userId', 'id')
 */
function requireOwnership(resourceField = 'userId') {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Autenticação necessária' });
      }

      // Admin tem acesso a tudo
      if (req.user.role === UserRole.ADMIN) {
        return next();
      }

      const resourceId = req.params[resourceField] || req.body[resourceField];
      
      if (!resourceId) {
        return res.status(400).json({ error: 'ID do recurso não fornecido' });
      }

      if (parseInt(resourceId) !== req.user.id) {
        logAccessDenied(req.user, req.path, req.user.role, [UserRole.ADMIN, 'owner']);
        return res.status(403).json({ 
          error: 'Acesso negado',
          message: 'Você só pode aceder aos seus próprios recursos' 
        });
      }

      next();
    } catch (error) {
      console.error('Erro no middleware de ownership:', error);
      res.status(500).json({ error: 'Erro de autorização' });
    }
  };
}

/**
 * Middleware opcional de autenticação (não falha se não houver token)
 */
function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = { role: UserRole.GUEST };
      return next();
    }

    const token = authHeader.substring(7);

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        req.user = { role: UserRole.GUEST };
      } else {
        req.user = decoded;
      }
      next();
    });
  } catch (error) {
    console.error('Erro no middleware de autenticação opcional:', error);
    req.user = { role: UserRole.GUEST };
    next();
  }
}

/**
 * Registar tentativa de acesso negado (para logs de segurança)
 */
function logAccessDenied(user, path, userRole, requiredRoles) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    userId: user.id,
    username: user.username || user.email,
    userRole: userRole,
    path: path,
    requiredRoles: requiredRoles,
    action: 'ACCESS_DENIED'
  };
  
  console.warn('🚫 Acesso negado:', JSON.stringify(logEntry, null, 2));
  
  // Aqui podes guardar em base de dados se necessário
  // saveSecurityLog(logEntry);
}

module.exports = { 
  authMiddleware,
  requireRole,
  requireAdmin,
  requireUser,
  requireOwnership,
  optionalAuth,
  UserRole
};
