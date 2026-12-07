import { prismaClient } from "@repo/db/client";
import { Router } from "express";

const getChatrouter:Router = Router();

getChatrouter.get("/chats:roomId",async(req,res)=>{
  const roomId = req.params.roomId
  try{
  const chats = await prismaClient.chat.findMany({
   where:{
     roomId :roomId
   },
    orderBy:{
        id:"asc"

    },
    take:50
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
