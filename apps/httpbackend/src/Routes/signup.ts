import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { signupSchema } from "@repo/common/commonZod";
import { JWT_Secret } from "@repo/backendcommon/config";
import { prismaClient } from "@repo/db/client";

const routerSignUp: Router = Router();

routerSignUp.post("/signup", async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Incorrect format of credentials" });
  }

  const { email, password, name } = parsed.data;

  try {
    const existingUser = await prismaClient.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists with this email" });
    }

    const storedPasswordHash = await bcrypt.hash(password, 10);

    const user = await prismaClient.user.create({
      data: {
        email,
        password: storedPasswordHash,
        name,
      },
    });

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_Secret, {
      expiresIn: "7d",
    });

    return res.status(201).json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default routerSignUp;