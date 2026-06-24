import mongoose, { Schema, Document, Types } from "mongoose";

export interface IApiKeyDocument extends Document {
  userId: Types.ObjectId;
  keyHash: string;
  label: string;
  createdAt: Date;
}

const apiKeySchema = new Schema<IApiKeyDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    keyHash: { type: String, required: true },
    label: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        const obj = ret as any;
        obj.id = obj._id.toString();
        delete obj._id;
        delete obj.__v;
        delete obj.keyHash;
        return obj;
      },
    },
  }
);

apiKeySchema.index({ userId: 1 });

export const ApiKey = mongoose.model<IApiKeyDocument>("ApiKey", apiKeySchema);
