import { prismaClient } from "@repo/db/client";
import { Router } from "express";

const getChatrouter:Router = Router();

getChatrouter.get("/chats",async(req,res)=>{
  const count = Number(req.query.count); 
  if (!count || count <= 0) {
    return res.status(400).json({ 
      error: "Please provide a valid count of how many chats you want" 
    });
  }
  try{
  const chats = await prismaClient.chat.findMany({
    take:count,
    orderBy:{
        id:"desc"

    }
  })
  res.status(200).json({
    messages:chats
  })
}
catch(err){
    res.status(500).send("Server error")
}

})

export default getChatrouter;
