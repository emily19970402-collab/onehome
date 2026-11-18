import { z } from "zod";
import { AREAS, REG_TYPES, normalizeRegNo, normalizeWhatsapp } from "./validation";

/** 中介注册（t027 / r303）。核实由管理员在 LPPEH 网站人工对照（t004）。 */
export const agentRegisterSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(200),
    password: z.string().min(8).max(72),
    name: z.string().trim().min(2).max(120),
    regType: z.enum(REG_TYPES),
    regNo: z.string().trim().min(3).max(24).regex(/^[A-Za-z0-9 ()\-\/.]+$/),
    agency: z.string().trim().min(2).max(160),
    agencyENo: z.string().trim().max(30).regex(/^[A-Za-z0-9 ()\-\/.]*$/).optional().default(""),
    whatsapp: z.string().trim().min(9).max(20),
    area: z.enum(AREAS),
    locale: z.enum(["zh", "en", "ms"]),
    refCode: z.string().trim().max(32).optional().default(""),
    pdpaConsent: z.literal(true),
    website: z.string().optional().default(""), // honeypot
  })
  .transform((v, ctx) => {
    const whatsapp = normalizeWhatsapp(v.whatsapp);
    if (!whatsapp) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["whatsapp"], message: "invalid_whatsapp" });
      return z.NEVER;
    }
    return { ...v, whatsapp, regNo: normalizeRegNo(v.regType, v.regNo) };
  });
