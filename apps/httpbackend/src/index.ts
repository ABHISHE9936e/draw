import express from "express";

const app = express();

import routerSignIn from "./Routes/signin.js";

import routerSignUp from "./Routes/signup.js";
import routerRoom from "./Routes/createRoom.js";

app.use(express.json());
app.use("/user",routerSignUp);
app.use("/user",routerSignIn);
app.use("/room",routerRoom);
app.listen(3001)
