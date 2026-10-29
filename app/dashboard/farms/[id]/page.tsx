import { Suspense } from "react";
import { FarmDetailClient } from "./FarmDetailClient";

export const instant = false;

export default async function FarmDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="p-10 text-sm text-slate-500">Loading farm...</div>}>
      <FarmDetailClient id={id} />
    </Suspense>
  );
}
