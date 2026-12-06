import { WebSocketServer, WebSocket } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_Secret } from "@repo/backendcommon/config";

const PORT = Number(process.env.WS_PORT) || 8080;
const JWT_SECRET = JWT_Secret

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", function connection(ws: WebSocket, req) {
  const url = req.url;
  if (!url) {
    ws.close(1008, "Invalid URL");
    return;
  }

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token");

  if (!token) {
    ws.close(1008, "Token missing");
    return;
  }

  let email: string;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload | string;
    if (typeof decoded === "string" || !decoded.email) {
      ws.close(1008, "Wrong JWT");
      return;
    }
    email = decoded.email as string;
  } catch {
    ws.close(1008, "Invalid or expired token");
    return;
  }

  console.log("Authenticated WS user:", email);

  ws.on("message", () => {
    ws.send(`Hello ${email}, you are connected to the WebSocket server!`);
  });
});