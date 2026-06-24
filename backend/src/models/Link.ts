import mongoose, { Schema, Document, Types } from "mongoose";
import config from "../config";

export interface ILinkDocument extends Document {
  userId: Types.ObjectId;
  slug: string;
  longUrl: string;
  title?: string;
  tags: string[];
  active: boolean;
  expiresAt?: Date;
  clickCount: number;
  createdAt: Date;
}

const linkSchema = new Schema<ILinkDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    slug: { type: String, required: true, unique: true },
    longUrl: { type: String, required: true },
    title: { type: String },
    tags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    expiresAt: { type: Date },
    clickCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        const obj = ret as any;
        obj.id = obj._id.toString();
        obj.shortUrl = config.baseUrl + "/" + obj.slug;
        delete obj._id;
        delete obj.__v;
        return obj;
      },
    },
  }
);

linkSchema.index({ slug: 1 }, { unique: true });
linkSchema.index({ userId: 1, createdAt: -1 });

export const Link = mongoose.model<ILinkDocument>("Link", linkSchema);
