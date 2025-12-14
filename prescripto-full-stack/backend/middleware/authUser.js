import jwt from 'jsonwebtoken'

// user authentication middleware
const authUser = (req, res, next) => {
    // Accept token either in `token` header or standard `Authorization` header
    const tokenHeader = req.headers.token || req.headers.authorization
    if (!tokenHeader) {
        return res.status(401).json({ success: false, message: 'Not authorized. Please login.' })
    }

    // Support "Bearer <token>" format
    const token = typeof tokenHeader === 'string' && tokenHeader.startsWith('Bearer ') ? tokenHeader.split(' ')[1] : tokenHeader

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.body.userId = decoded.id
        return next()
    } catch (err) {
        console.error('AuthUser verify error:', err && err.message ? err.message : err)
        return res.status(401).json({ success: false, message: 'Invalid or expired token. Please login again.' })
    }
}

export default authUser;