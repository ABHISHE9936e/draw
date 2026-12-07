import express from "express";

const app = express();

import routerSignIn from "./Routes/signin.js";

import routerSignUp from "./Routes/signup.js";
import routerRoom from "./Routes/createRoom.js";

import getChatrouter from "./Routes/getchats.js";
import cors from "cors";

app.use(
  cors({
    origin: "http://localhost:3000", // or your Next.js dev URL
    credentials: true,
  })
);

app.use(express.json());
app.use("/user",routerSignUp);
app.use("/user",routerSignIn);
app.use("/room",routerRoom);
app.use("/chat",getChatrouter);
app.listen(3001)
