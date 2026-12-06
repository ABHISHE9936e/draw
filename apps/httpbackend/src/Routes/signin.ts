import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { JWT_Secret } from "@repo/backendcommon/config";
import { signinSchema } from "@repo/common/commonZod";
import { prismaClient } from "@repo/db/client";

const routerSignIn: Router = Router();

routerSignIn.post("/signin", async (req, res) => {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Incorrect format of credentials" });
  }

  const { email, password } = parsed.data;

  try {
    const user = await prismaClient.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_Secret,
      { expiresIn: "7d" }
    );

    return res.status(200).json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default routerSignIn;