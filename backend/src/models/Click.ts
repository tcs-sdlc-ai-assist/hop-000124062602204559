import mongoose, { Schema, Document, Types } from "mongoose";

export interface IClickDocument extends Document {
  linkId: Types.ObjectId;
  ts: Date;
  referrer: string;
  country: string;
  device: "desktop" | "mobile" | "tablet" | "other";
  browser: string;
}

const clickSchema = new Schema<IClickDocument>(
  {
    linkId: {
      type: Schema.Types.ObjectId,
      ref: "Link",
      required: true,
      index: true,
    },
    ts: { type: Date, default: Date.now },
    referrer: { type: String, default: "" },
    country: { type: String, default: "" },
    device: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "other"],
      default: "other",
    },
    browser: { type: String, default: "" },
  },
  {
    toJSON: {
      virtuals: true,
    },
  }
);

clickSchema.index({ linkId: 1, ts: 1 });
clickSchema.index({ ts: 1 }, { expireAfterSeconds: 7776000 });

export const Click = mongoose.model<IClickDocument>("Click", clickSchema);
