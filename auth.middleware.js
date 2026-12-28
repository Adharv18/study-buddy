import jwt from 'jsonwebtoken'

export const requireAuth = (req,res,next)=>{
    const header = req.headers.authorization
    if(!header){
        return res.status(401).json({error : "Token is missing"})
    }
    const token = header.split(' ')[1]
    try{
        const decoded = jwt.verify(token,process.env.JWT_CODE)
        req.userId = decoded.userId
        next()
    }catch(err){
        console.log('Token problem:',err.message)
        res.status(401).json({error : "Invalid or expired token"})
    }

}