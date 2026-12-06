import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { JWT_Secret } from "@repo/backendcommon/config";


export interface AuthenticatedRequest extends Request {
  email?: string;
  userId?:string
}

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Authorization header missing" });
  }
 if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Invalid authorization header format" });
  }
  const token = authHeader.slice("Bearer ".length).trim();
  try{
     const decoded = jwt.verify(token, JWT_Secret);
     if(typeof decoded === "string" || !decoded.email){
        return res.status(403).json({ message: "Invalid token" });
     }
   req.userId = decoded.userId as string;
   req.email = decoded.email as string;
    return next();
  }
  catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }

}

