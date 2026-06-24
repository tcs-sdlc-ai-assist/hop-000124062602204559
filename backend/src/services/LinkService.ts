import { nanoid } from "nanoid";
import mongoose from "mongoose";
import { Link } from "../models/Link";
import { Click } from "../models/Click";
import { lruCacheService } from "./LRUCacheService";
import { NotFoundError, ConflictError, ValidationError } from "../errors";
import {
  CreateLinkInput,
  EditLinkInput,
  LinkAnalytics,
  PaginatedResponse,
} from "../types";
import { ILinkDocument } from "../models/Link";

const RESERVED_WORDS = [
  "api",
  "admin",
  "login",
  "register",
  "dashboard",
  "health",
  "healthz",
  "readyz",
  "static",
  "assets",
];

export class LinkService {
  static async createLink(
    input: CreateLinkInput,
    userId?: string
  ): Promise<Record<string, unknown>> {
    let slug: string;

    if (input.customAlias) {
      const lower = input.customAlias.toLowerCase();
      if (RESERVED_WORDS.includes(lower)) {
        throw new ValidationError(
          `The alias "${input.customAlias}" is reserved and cannot be used`
        );
      }
      slug = input.customAlias;
    } else {
      slug = nanoid(7);
    }

    const linkData: Record<string, unknown> = {
      userId: userId || null,
      slug,
      longUrl: input.longUrl,
      tags: input.tags || [],
    };

    if (input.expiresAt) {
      linkData.expiresAt = new Date(input.expiresAt);
    }

    const maxRetries = 5;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const link = await Link.create(linkData);
        return link.toJSON() as unknown as Record<string, unknown>;
      } catch (err: unknown) {
        const mongoErr = err as { code?: number };
        if (mongoErr.code === 11000) {
          if (input.customAlias) {
            throw new ConflictError(
              `The alias "${input.customAlias}" is already taken`
            );
          }
          // Collision on generated slug — retry with a new one
          slug = nanoid(7);
          linkData.slug = slug;
          continue;
        }
        throw err;
      }
    }

    throw new ConflictError(
      "Unable to generate a unique slug after multiple attempts"
    );
  }

  static async getLink(
    id: string,
    userId: string
  ): Promise<Record<string, unknown>> {
    const link = await Link.findOne({
      _id: id,
      userId,
    });

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    return link.toJSON() as unknown as Record<string, unknown>;
  }

  static async listLinks(
    userId: string,
    page: number,
    pageSize: number,
    tag?: string
  ): Promise<PaginatedResponse<Record<string, unknown>>> {
    const filter: Record<string, unknown> = { userId };

    if (tag) {
      filter.tags = { $in: [tag] };
    }

    const [links, total] = await Promise.all([
      Link.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .exec(),
      Link.countDocuments(filter).exec(),
    ]);

    return {
      links: links.map(
        (l) => l.toJSON() as unknown as Record<string, unknown>
      ),
      total,
      page,
      pageSize,
    };
  }

  static async updateLink(
    id: string,
    userId: string,
    input: EditLinkInput
  ): Promise<Record<string, unknown>> {
    const updateData: Record<string, unknown> = {};

    if (input.tags !== undefined) {
      updateData.tags = input.tags;
    }
    if (input.expiresAt !== undefined) {
      updateData.expiresAt = new Date(input.expiresAt);
    }
    if (input.active !== undefined) {
      updateData.active = input.active;
    }
    if (input.title !== undefined) {
      updateData.title = input.title;
    }

    const link = await Link.findOneAndUpdate(
      { _id: id, userId },
      { $set: updateData },
      { new: true }
    );

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    // Invalidate cache if active status changed
    if (input.active !== undefined) {
      lruCacheService.invalidate(link.slug);
    }

    return link.toJSON() as unknown as Record<string, unknown>;
  }

  static async deleteLink(id: string, userId: string): Promise<void> {
    const link = await Link.findOneAndDelete({ _id: id, userId });

    if (!link) {
      throw new NotFoundError("Link not found");
    }

    lruCacheService.invalidate(link.slug);
  }

  static async getAnalytics(
    linkId: string,
    userId: string,
    from?: string,
    to?: string
  ): Promise<LinkAnalytics> {
    // Verify link ownership
    const link = await Link.findOne({ _id: linkId, userId });
    if (!link) {
      throw new NotFoundError("Link not found");
    }

    const matchStage: Record<string, unknown> = {
      linkId: new mongoose.Types.ObjectId(linkId),
    };

    if (from || to) {
      const tsFilter: Record<string, Date> = {};
      if (from) {
        tsFilter.$gte = new Date(from);
      }
      if (to) {
        tsFilter.$lte = new Date(to);
      }
      matchStage.ts = tsFilter;
    }

    const [timelineResult, referrerResult, deviceResult, countryResult] =
      await Promise.all([
        // Timeline: group by date
        Click.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$ts" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, date: "$_id", count: 1 } },
        ]),
        // Top 10 referrers
        Click.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: "$referrer",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 10 },
          { $project: { _id: 0, name: "$_id", count: 1 } },
        ]),
        // Device breakdown
        Click.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: "$device",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $project: { _id: 0, name: "$_id", count: 1 } },
        ]),
        // Country breakdown
        Click.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: "$country",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $project: { _id: 0, name: "$_id", count: 1 } },
        ]),
      ]);

    const totalClicks = timelineResult.reduce(
      (sum: number, item: { count: number }) => sum + item.count,
      0
    );

    return {
      clicks: timelineResult as { date: string; count: number }[],
      referrers: referrerResult as { name: string; count: number }[],
      devices: deviceResult as { name: string; count: number }[],
      countries: countryResult as { name: string; count: number }[],
      totalClicks,
    };
  }
}
