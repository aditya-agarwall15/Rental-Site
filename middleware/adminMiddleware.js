const jwt = require('jsonwebtoken');

const adminMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).render('/home12', { message: 'Unauthorized', success: false });
        }

        const decoded = jwt.verify(token, process.env.jwt_SECRET);
        if (!decoded.isAdmin) {
            return res.status(403).json({ message: 'Admin access required', success: false });
        }

        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token', success: false });
    }
};

module.exports = adminMiddleware;
