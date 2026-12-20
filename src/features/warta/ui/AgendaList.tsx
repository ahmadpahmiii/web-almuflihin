import {
  ArrowRight,
  CalendarBlank,
  MapPin,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import {
  formatWibDateTime,
  formatWibShortDate,
  getWibDateParts,
  splitAgendaByWib,
} from "@/shared/lib/formatters";
import { Badge } from "@/shared/ui/Badge";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";
import type { AgendaItem } from "../domain/types";

interface AgendaCardProps {
  item: AgendaItem;
  isPast?: boolean;
}

function AgendaCard({ item, isPast = false }: AgendaCardProps) {
  const parts = getWibDateParts(item.startDate);

  return (
    <article
      className={`flex flex-col gap-5 rounded-[8px] border border-border p-5 sm:flex-row sm:items-start sm:p-6 ${
        isPast ? "bg-surface-subtle/60" : "bg-surface"
      }`}
    >
      <div className="flex shrink-0 items-start gap-4 sm:flex-col sm:items-center">
        <div
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-[6px] border border-border text-center ${
            isPast ? "bg-surface text-ink-muted" : "bg-brand-soft text-brand"
          }`}
        >
          <span className="font-mono text-xl font-medium leading-none tabular-nums">
            {parts.day}
          </span>
          <span className="mt-1 text-xs font-medium">{parts.monthShort}</span>
        </div>
        <span className="font-mono text-xs text-ink-subtle tabular-nums sm:text-center">
          {parts.year}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={isPast ? "neutral" : "brand"}>{item.category}</Badge>
          {isPast ? (
            <Badge tone="neutral">Telah Selesai</Badge>
          ) : (
            <Badge tone="open">Akan Datang</Badge>
          )}
        </div>

        <h4 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">
          {item.title}
        </h4>

        <p className="mt-2 max-w-[60ch] text-sm leading-[1.65] text-ink-muted">
          {item.summary}
        </p>

        <div className="mt-4 flex flex-col gap-1.5 text-xs text-ink-subtle sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <span className="flex items-center gap-1.5 font-mono tabular-nums">
            <CalendarBlank size={14} weight="regular" aria-hidden="true" />
            <span>
              {formatWibDateTime(item.startDate)}
              {item.endDate
                ? ` hingga ${formatWibShortDate(item.endDate)}`
                : ""}
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} weight="regular" aria-hidden="true" />
            <span>{item.location}</span>
          </span>
        </div>

        {item.infoUrl && !isPast ? (
          <div className="mt-4">
            <Link
              href={item.infoUrl}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
            >
              <span>Informasi Selengkapnya</span>
              <ArrowRight size={14} weight="regular" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>

      {item.posterMedia ? (
        <div className="w-full shrink-0 sm:w-36">
          <PlaceholderFrame
            shotId={item.posterMedia.shotId}
            aspectRatio={item.posterMedia.aspectRatio}
            subject={item.posterMedia.subject}
            src={item.posterMedia.imageUrl}
            objectPosition={item.posterMedia.objectPosition}
            sizes="(min-width: 640px) 144px, 94vw"
            aspectClass="aspect-[4/5]"
          />
        </div>
      ) : null}
    </article>
  );
}

interface AgendaListProps {
  items: readonly AgendaItem[];
}

export function AgendaList({ items }: AgendaListProps) {
  const { upcoming, past } = splitAgendaByWib(items);

  return (
    <div className="space-y-12">
      <div>
        <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
          <h3 className="font-serif text-2xl font-medium text-ink">
            Agenda Akan Datang
          </h3>
          <span className="font-mono text-xs text-ink-subtle tabular-nums">
            Zona waktu WIB
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {upcoming.length > 0 ? (
            upcoming.map((item) => <AgendaCard key={item.id} item={item} />)
          ) : (
            <EmptyState
              title="Belum Ada Agenda Mendatang"
              description="Belum ada agenda mendatang yang dijadwalkan saat ini."
            />
          )}
        </div>
      </div>

      {past.length > 0 ? (
        <div>
          <h3 className="border-b border-border pb-3 font-serif text-2xl font-medium text-ink-muted">
            Agenda Telah Selesai
          </h3>
          <div className="mt-6 space-y-4">
            {past.map((item) => (
              <AgendaCard key={item.id} item={item} isPast />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
