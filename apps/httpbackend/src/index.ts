import express from "express";

const app = express();

import routerSignIn from "./Routes/signin.js";

import routerSignUp from "./Routes/signup.js";
import routerRoom from "./Routes/createRoom.js";

import getChatrouter from "./Routes/getchats.js";
import cors from "cors";
const allowedOrigins = ["http://localhost:3000",
	"http://172.198.79.104:3000",
  "http://thedrawappdevfe.duckdns.org:3000",
	"http://thedrawappdevfe.duckdns.org"
]
app.use(
  cors({
    origin: allowedOrigins, // or your Next.js dev URL
    credentials: true,
  })
);

app.use(express.json());
app.use("/user",routerSignUp);
app.use("/user",routerSignIn);
app.use("/room",routerRoom);
app.use("/chat",getChatrouter);
app.listen(3001)
