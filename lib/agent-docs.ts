/** 核实证件规则（前后端共用） */
export const DOC_KINDS = ["ren_card", "agency_letter", "other"] as const;
export type DocKind = (typeof DOC_KINDS)[number];
export const DOC_MAX_BYTES = 5 * 1024 * 1024;
export const DOC_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf",
};

/** 证件路径必须在自己的文件夹：{agent_id}/{kind}-{时间}.{ext}（与 002 的 agent-docs Storage policy 一致） */
export function isOwnDocPath(path: string, agentId: string): boolean {
  return new RegExp(`^${agentId}/(ren_card|agency_letter|other)-[0-9]{10,16}\\.(jpg|png|webp|pdf)$`).test(path);
}
