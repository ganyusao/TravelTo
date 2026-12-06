import { SectionTitle } from "@/components/shared/section-title";
import { DestinationCard } from "./destination-card";
import { destinationsList } from "@/lib/data/destinations";

export function DestinationsSection() {
  return (
    <section className="deferred-section space-y-6">
      <SectionTitle
        eyebrow="Cẩm nang địa phương"
        title="Điểm đến được yêu thích nhất"
        subtitle="Tổng hợp kinh nghiệm ăn uống, lịch trình và thời điểm đẹp nhất tại những vùng đất nổi bật của Việt Nam."
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {destinationsList.map((destination) => (
          <DestinationCard key={destination.id} destination={destination} />
        ))}
      </div>
    </section>
  );
}
