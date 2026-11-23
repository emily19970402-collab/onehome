import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { Header } from "../../founding/Header";
import { AdminAgents } from "./AdminAgents";

type Props = { params: Promise<{ locale: string }> };

export const metadata: Metadata = { title: "中介核实 | One Home 管理", robots: { index: false, follow: false } };

/** 管理员核实页（只给 admin_users 名单里的人用；接口在服务端再检查一次） */
export default async function AdminAgentsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <Header locale={locale as Locale} path="admin/agents" />
      <main className="wrap section">
        <AdminAgents locale={locale as Locale} />
      </main>
    </>
  );
}
