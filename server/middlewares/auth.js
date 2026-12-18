import jwt from "jsonwebtoken";

export const requireAuth = async(req,res,next)=>{
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({ error: "Authentication required" });
    } 

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
        });
        req.userId = payload.sub;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired session" });
    }
}