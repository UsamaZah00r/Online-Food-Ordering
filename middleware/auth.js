const auth = {
    isLoggedIn: (req, res, next) => {
        if (req.session.user) {
            return next();
        }
        return res.status(401).json({ message: 'Please log in first' });
    },

    isAdmin: (req, res, next) => {
        if (req.session.user && req.session.user.role === 'admin') {
            return next();
        }
        return res.status(403).json({ message: 'Admin access required' });
    }
};

module.exports = auth;