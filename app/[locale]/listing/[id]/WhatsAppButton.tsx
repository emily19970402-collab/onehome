"use client";

/** 先记录一次询问，再打开 WhatsApp。记录失败也照样打开，不挡住买家。 */
export function WhatsAppButton({ listingId, href, label }: { listingId: string; href: string; label: string }) {
  function onClick() {
    try {
      const body = JSON.stringify({ listingId, channel: "whatsapp" });
      if (!navigator.sendBeacon?.("/api/inquiry", new Blob([body], { type: "application/json" }))) {
        void fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
      }
    } catch {
      /* 忽略 */
    }
  }
  return (
    <a className="btn btn-wa" href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      💬 {label}
    </a>
  );
}
