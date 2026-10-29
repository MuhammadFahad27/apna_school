import { LoaderVisual } from "@/components/GlobalLoader";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-[55vh] w-full items-center justify-center py-12">
      <LoaderVisual isOverlay={false} />
    </div>
  );
}
