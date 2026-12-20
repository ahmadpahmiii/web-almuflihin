import {
  ArrowLeft,
  ArrowRight,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllWarta,
  getRelatedWarta,
  getWartaBySlug,
} from "@/features/warta/data/wartaRepository";
import { formatWibDate } from "@/shared/lib/formatters";
import { EditorialImageReveal } from "@/shared/motion/EditorialImageReveal";
import { Badge } from "@/shared/ui/Badge";
import { ButtonLink } from "@/shared/ui/Button";
import { Container } from "@/shared/ui/Container";
import { PlaceholderFrame } from "@/shared/ui/PlaceholderFrame";

interface WartaDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await getAllWarta();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: WartaDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getWartaBySlug(slug);
  if (!article) {
    return { title: "Artikel Tidak Ditemukan" };
  }
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function WartaDetailPage({
  params,
}: WartaDetailPageProps) {
  const { slug } = await params;
  const article = await getWartaBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = await getRelatedWarta(slug, 2);
  const shareText = `${article.title} · Pondok Pesantren Al-Muflihin Cirebon\nhttps://almuflihin.ponpes.id/warta/${article.slug}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <>
      <article className="bg-canvas py-14 lg:py-20">
        <Container>
          <div className="mx-auto max-w-[68ch]">
            <Link
              href="/warta"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-brand"
            >
              <ArrowLeft size={15} weight="regular" aria-hidden="true" />
              <span>Kembali ke Warta &amp; Agenda</span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <Badge tone="brand">{article.category}</Badge>
              <span className="font-mono text-xs text-ink-subtle tabular-nums">
                {formatWibDate(article.publishedAt)}
              </span>
              <span className="text-xs text-ink-subtle">
                {article.readingTimeMinutes} menit baca
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-medium tracking-[-0.025em] text-ink leading-[1.16] sm:text-4xl lg:text-5xl">
              {article.title}
            </h1>

            <p className="mt-4 text-sm font-medium text-ink-muted">
              Oleh {article.authorName}
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <EditorialImageReveal immediate delay={0.06}>
              <PlaceholderFrame
                shotId={article.coverMedia.shotId}
                aspectRatio={article.coverMedia.aspectRatio}
                subject={article.coverMedia.subject}
                src={article.coverMedia.imageUrl}
                objectPosition={article.coverMedia.objectPosition}
                aspectClass="aspect-[16/10]"
                sizes="(min-width: 1024px) 896px, 94vw"
                priority
                variant="stage"
              />
            </EditorialImageReveal>
          </div>

          <div className="mx-auto mt-10 max-w-[68ch] space-y-6 text-base leading-[1.75] text-ink sm:text-lg">
            {article.body.map((block, index) => {
              const key = `${block.type}-${index}`;
              if (block.type === "heading") {
                return (
                  <h2
                    key={key}
                    className="pt-4 font-serif text-2xl font-medium tracking-[-0.015em] text-ink sm:text-3xl"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={key}
                    className="rounded-[8px] border border-border border-l-4 border-l-brand bg-surface p-6 font-serif text-xl italic leading-relaxed text-ink"
                  >
                    <p>&ldquo;{block.text}&rdquo;</p>
                    {block.attribution ? (
                      <footer className="mt-3 font-sans text-sm not-italic text-ink-muted">
                        {block.attribution}
                      </footer>
                    ) : null}
                  </blockquote>
                );
              }
              return (
                <p key={key} className="text-ink-muted">
                  {block.text}
                </p>
              );
            })}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
              <div>
                <p className="text-sm font-medium text-ink">
                  Bagikan warta ini
                </p>
                <p className="text-xs text-ink-subtle">
                  Teruskan informasi resmi kepada wali santri atau kerabat.
                </p>
              </div>
              <ButtonLink
                href={whatsappShareUrl}
                external
                variant="primary"
                size="md"
              >
                <WhatsappLogo size={18} weight="regular" aria-hidden="true" />
                <span>Bagikan ke WhatsApp</span>
              </ButtonLink>
            </div>
          </div>
        </Container>
      </article>

      {related.length > 0 ? (
        <section
          aria-labelledby="related-warta-heading"
          className="border-t border-border bg-surface py-16 lg:py-20"
        >
          <Container>
            <div className="mx-auto max-w-4xl">
              <h2
                id="related-warta-heading"
                className="font-serif text-2xl font-medium text-ink sm:text-3xl"
              >
                Warta Lainnya
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                {related.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col rounded-[8px] border border-border bg-canvas p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">{item.category}</Badge>
                      <span className="font-mono text-xs text-ink-subtle tabular-nums">
                        {formatWibDate(item.publishedAt)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-medium leading-snug text-ink">
                      <Link
                        href={`/warta/${item.slug}`}
                        className="transition-colors hover:text-brand hover:underline"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                      {item.excerpt}
                    </p>
                    <Link
                      href={`/warta/${item.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                    >
                      <span>Baca Artikel</span>
                      <ArrowRight
                        size={14}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
