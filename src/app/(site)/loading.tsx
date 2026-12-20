import { Container } from "@/shared/ui/Container";
import { CardSkeleton, Skeleton } from "@/shared/ui/Skeleton";

export default function SiteLoading() {
  return (
    <output
      aria-busy="true"
      aria-label="Memuat halaman"
      className="block py-16 lg:py-24"
    >
      <Container>
        <div className="max-w-2xl space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </Container>
    </output>
  );
}
