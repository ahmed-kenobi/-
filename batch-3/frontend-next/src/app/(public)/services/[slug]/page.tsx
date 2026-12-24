import { notFound } from "next/navigation";
import { SERVICES, serviceBySlug } from "../../../../lib/data/services";
import { ServiceDetail } from "./ServiceDetail";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!serviceBySlug(slug)) notFound();
  return <ServiceDetail slug={slug} />;
}
