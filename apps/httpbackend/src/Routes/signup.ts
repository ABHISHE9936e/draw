import z from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {Router} from "express";
import { signupSchema } from "../validators/validations.js";
const routerSignUp: Router = Router();

routerSignUp.post("/signup",async(req,res)=>{
const parsed = signupSchema.safeParse(req.body);
if(!parsed.success){
    return res.status(400).send("Incoorect format of credentials");


}
 
const {email,password,name} = parsed.data;
const storedPasswordHash = await bcrypt.hash(password,10);
const token = jwt.sign({email},"MYSCRETJWTKEY",{
    expiresIn:"7d"
})
return res.status(200).json({
    token
})

})
export default routerSignUp; 