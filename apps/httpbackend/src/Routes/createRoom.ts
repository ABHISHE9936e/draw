import { authenticateToken } from "../middleware/middleware1.js";
import { Router } from "express";
import {z} from "zod";
import { AuthenticatedRequest } from "../middleware/middleware1.js";

const routerRoom: Router = Router();

const createRoomSchema = z.object({
  name: z.string().min(2).max(60),
});

routerRoom.post("/create-room", authenticateToken, (req: AuthenticatedRequest, res) => {
  const parsed = createRoomSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  return res.status(201).json({
    room: {
      id: "room_1",
      name: parsed.data.name,
      createdBy: req.email,
    },
  });
});

export default routerRoom;

