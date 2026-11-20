import { z } from "zod";

/** 房源刊登表单校验（r304 / t028）。与 002_core_schema.sql 的 check 约束一致。 */
export const LISTING_PROPERTY_TYPES = ["condo", "apartment", "flat", "terrace", "townhouse", "semi_d", "bungalow", "shop", "land", "other"] as const;
export const LISTING_STATES = ["kl", "selangor", "johor", "penang", "putrajaya", "negeri_sembilan", "melaka", "perak", "kedah", "pahang", "kelantan", "terengganu", "perlis", "sabah", "sarawak", "labuan"] as const;
export const MAX_PHOTOS = 20;

const text = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));
const int = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(min).max(max).nullable()).optional();

export const listingDraftSchema = z
  .object({
    purpose: z.enum(["sale", "rent"]),
    market: z.enum(["subsale", "new_launch"]).default("subsale"),
    property_type: z.enum(LISTING_PROPERTY_TYPES),
    source_locale: z.enum(["zh", "en", "ms"]).default("en"),
    title_zh: text(140), title_en: text(140), title_ms: text(140),
    description_zh: text(5000), description_en: text(5000), description_ms: text(5000),
    price_rm: z.preprocess((v) => Number(v), z.number().positive().max(1_000_000_000)),
    state: z.enum(LISTING_STATES),
    city: z.string().trim().min(2).max(80),
    project_name: text(120),
    address: text(240),
    lat: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().min(0.5).max(7.5).nullable()).optional(),
    lng: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().min(99).max(120).nullable()).optional(),
    bedrooms: int(0, 20), bathrooms: int(0, 20),
    built_up_sqft: int(1, 1_000_000), land_sqft: int(1, 10_000_000),
    tenure: z.enum(["freehold", "leasehold"]).nullable().optional(),
    furnishing: z.enum(["unfurnished", "partial", "full"]).nullable().optional(),
  })
  .refine((v) => v.title_zh || v.title_en || v.title_ms, { path: ["title_en"], message: "title_required" })
  // 原文语言那一栏必须有标题
  .refine((v) => v[`title_${v.source_locale}` as const], { path: ["source_locale"], message: "source_title_required" });

/** PATCH 只改送来的栏位 */
export const listingPatchSchema = z.object(listingDraftSchema._def.schema._def.schema.shape).partial();

export type ListingDraft = z.infer<typeof listingDraftSchema>;

/** 照片路径必须在自己的文件夹：{agent_id}/{listing_id}/xxx.jpg|webp */
export function isOwnPhotoPath(path: string, agentId: string, listingId: string): boolean {
  return new RegExp(`^${agentId}/${listingId}/[A-Za-z0-9_-]{1,64}\\.(jpe?g|webp)$`).test(path);
}
