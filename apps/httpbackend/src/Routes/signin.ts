
import bcrpyt from "bcrypt";
import jwt from "jsonwebtoken";
import {Router} from "express";
import { signinSchema } from "../validators/validations.js";
const routerSignIn: Router = Router();

routerSignIn.post("/signup",async (req,res)=>{
const parsed = signinSchema.safeParse(req.body);
if(!parsed.success){
    return res.status(400).send("Incorrect format of credentials");


}
 
const {email,password} = parsed.data;
const storedPasswordHash = await bcrpyt.hash(password,10);

const token = jwt.sign({email},"MYSCRETJWTKEY",{
    expiresIn:"7d"
})
return res.status(200).json({
    token
})

})
export default routerSignIn; 