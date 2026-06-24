import { nanoid } from "nanoid";
import bcrypt from "bcrypt";
import { ApiKey } from "../models/ApiKey";
import { NotFoundError } from "../errors";

export class ApiKeyService {
  static async createKey(
    userId: string,
    label: string
  ): Promise<Record<string, unknown>> {
    const plaintext = nanoid(32);
    const keyHash = await bcrypt.hash(plaintext, 10);

    const apiKey = await ApiKey.create({
      userId,
      keyHash,
      label,
    });

    const json = apiKey.toJSON() as Record<string, unknown>;
    return { ...json, key: plaintext };
  }

  static async listKeys(userId: string): Promise<Record<string, unknown>[]> {
    const keys = await ApiKey.find({ userId }).sort({ createdAt: -1 }).exec();
    return keys.map((k) => k.toJSON() as unknown as Record<string, unknown>);
  }

  static async deleteKey(id: string, userId: string): Promise<void> {
    const key = await ApiKey.findOneAndDelete({ _id: id, userId });

    if (!key) {
      throw new NotFoundError("API key not found");
    }
  }

  static async validateKey(plaintext: string): Promise<string | null> {
    const keys = await ApiKey.find({}).exec();

    for (const key of keys) {
      const match = await bcrypt.compare(plaintext, key.keyHash);
      if (match) {
        return key.userId.toString();
      }
    }

    return null;
  }
}
