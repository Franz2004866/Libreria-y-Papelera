export function requireAuthentication(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Se requiere iniciar sesión.' });
  }
  return next();
}
