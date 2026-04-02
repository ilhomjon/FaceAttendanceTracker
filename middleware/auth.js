function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.locals.currentUser = req.session.user;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('error', {
        error: { status: 403, message: 'Access denied. Insufficient permissions.' },
        active: '',
      });
    }
    res.locals.currentUser = req.session.user;
    next();
  };
}

function injectUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
}

module.exports = { requireAuth, requireRole, injectUser };
