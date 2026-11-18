import "server-only";
import { z } from "zod";
import type { Locale } from "./i18n";
import { getServiceClient } from "./supabase";

export const PROPERTY_TYPES = ["condo", "apartment", "flat", "terrace", "townhouse", "semi_d", "bungalow", "shop", "land", "other"] as const;
export const STATES = ["kl", "selangor", "johor", "penang", "putrajaya", "negeri_sembilan", "melaka", "perak", "kedah", "pahang", "kelantan", "terengganu", "perlis", "sabah", "sarawak", "labuan"] as const;
export const PAGE_SIZE = 20;

export type PublicListing = {
  id: string;
  purpose: "sale" | "rent";
  market: "subsale" | "new_launch";
  property_type: string;
  source_locale: Locale;
  title_zh: string | null; title_en: string | null; title_ms: string | null;
  description_zh: string | null; description_en: string | null; description_ms: string | null;
  price_rm: number;
  state: string;
  city: string;
  project_name: string | null;
  lat: number | null; lng: number | null;
  bedrooms: number | null; bathrooms: number | null;
  built_up_sqft: number | null; land_sqft: number | null;
  tenure: string | null; furnishing: string | null;
  agent_reg_no: string | null; agency_e_no: string | null;
  is_promoted: boolean;
  published_at: string | null; refreshed_at: string | null;
  agent_id: string; agent_name: string; agent_agency: string; agent_whatsapp: string; agent_reg_type: string;
  is_test: boolean;
  cover_path: string | null;
};

const num = z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().finite().nonnegative().optional());

/** 网址参数 → 搜索条件（不合法的参数直接忽略） */
export const searchSchema = z.object({
  purpose: z.enum(["sale", "rent"]).optional().catch(undefined),
  state: z.enum(STATES).optional().catch(undefined),
  type: z.enum(PROPERTY_TYPES).optional().catch(undefined),
  q: z.string().trim().max(60).optional().catch(undefined),
  min: num.catch(undefined),
  max: num.catch(undefined),
  beds: num.catch(undefined),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional().catch(undefined),
  page: z.preprocess((v) => (v ? Number(v) : 1), z.number().int().min(1).max(500)).catch(1),
});
export type SearchFilters = z.infer<typeof searchSchema>;

export function parseSearchParams(sp: Record<string, string | string[] | undefined>): SearchFilters {
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  return searchSchema.parse(flat);
}

export type SearchResult = { configured: boolean; items: PublicListing[]; total: number };

export async function searchListings(f: SearchFilters): Promise<SearchResult> {
  const supabase = getServiceClient();
  if (!supabase) return { configured: false, items: [], total: 0 };

  let query = supabase.from("public_listings").select("*", { count: "exact" });
  if (f.purpose) query = query.eq("purpose", f.purpose);
  if (f.state) query = query.eq("state", f.state);
  if (f.type) query = query.eq("property_type", f.type);
  if (f.min !== undefined) query = query.gte("price_rm", f.min);
  if (f.max !== undefined) query = query.lte("price_rm", f.max);
  if (f.beds !== undefined) query = query.gte("bedrooms", f.beds);
  if (f.q) {
    // 去掉会影响 PostgREST or() 语法的字符
    const term = f.q.replace(/[,()*%\\]/g, " ").trim();
    if (term) query = query.or(`city.ilike.%${term}%,project_name.ilike.%${term}%`);
  }
  if (f.sort === "price_asc") query = query.order("price_rm", { ascending: true });
  else if (f.sort === "price_desc") query = query.order("price_rm", { ascending: false });
  else query = query.order("is_promoted", { ascending: false }).order("refreshed_at", { ascending: false, nullsFirst: false });

  const from = (f.page - 1) * PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) {
    console.error("searchListings failed", error.message);
    return { configured: true, items: [], total: 0 };
  }
  return { configured: true, items: (data ?? []) as PublicListing[], total: count ?? 0 };
}

export async function getListing(id: string): Promise<{ listing: PublicListing; photos: string[] } | null> {
  if (!z.string().uuid().safeParse(id).success) return null;
  const supabase = getServiceClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("public_listings").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const { data: photos } = await supabase
    .from("listing_photos")
    .select("path")
    .eq("listing_id", id)
    .order("sort", { ascending: true });
  return { listing: data as PublicListing, photos: (photos ?? []).map((p) => photoUrl(p.path as string)) };
}

export function photoUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/$/, "");
  return `${base}/storage/v1/object/public/listing-photos/${path}`;
}

/** 按访客语言取标题 / 描述，没有就退回原文语言，再退回任何一种 */
export function pickText(l: PublicListing, field: "title" | "description", locale: Locale): string {
  const order: Locale[] = [locale, l.source_locale, "en", "zh", "ms"];
  for (const lc of order) {
    const v = l[`${field}_${lc}` as const];
    if (v) return v;
  }
  return "";
}

export function formatPrice(rm: number, locale: Locale): string {
  const tag = locale === "zh" ? "zh-MY" : locale === "ms" ? "ms-MY" : "en-MY";
  return `RM ${new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(Number(rm))}`;
}

/** wa.me 链接：号码只留数字 */
export function waLink(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
