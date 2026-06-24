import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import config from "../config";
import { AuthError, ConflictError } from "../errors";
import { RegisterInput, LoginInput, AuthPayload } from "../types";

export class AuthService {
  static async register(
    input: RegisterInput
  ): Promise<{ token: string; user: { id: string; name: string; email: string } }> {
    const existing = await User.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await User.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
    });

    const payload: AuthPayload = {
      userId: user._id.toString(),
      email: user.email,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const token = (jwt.sign as any)(
      { userId: payload.userId, email: payload.email },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    ) as string;

    return {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  }

  static async login(
    input: LoginInput
  ): Promise<{ token: string; user: { id: string; name: string; email: string } }> {
    const user = await User.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AuthError("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AuthError("Invalid email or password");
    }

    const payload: AuthPayload = {
      userId: user._id.toString(),
      email: user.email,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const token = (jwt.sign as any)(
      { userId: payload.userId, email: payload.email },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    ) as string;

    return {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  }
}
