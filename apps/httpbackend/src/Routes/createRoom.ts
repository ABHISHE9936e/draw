import { authenticateToken } from "../middleware/middleware1.js";
import { Router } from "express";
import {z} from "zod";
import { AuthenticatedRequest } from "../middleware/middleware1.js";
import {createRoomSchema} from "@repo/common/commonZod";
const routerRoom: Router = Router();
import { prismaClient } from "@repo/db/client";



routerRoom.post("/create-room", authenticateToken, async(req: AuthenticatedRequest, res) => {
  const parsed = createRoomSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
   
  try{
  const {slug} = parsed.data;
  const id = req.userId
  if(!id){
    return res.status(400).send("id not defined");
  }
  console.log("room is being created")
  await prismaClient.room.create({
    data: {
      slug,
      adminId:id
      
    }
  });
  return res.status(201).json({
    room: {
      createdBy: req.email,
      slug
    },
  });
}
catch(err){
  res.status(500).json({ error: err })
}
});


export default routerRoom;

