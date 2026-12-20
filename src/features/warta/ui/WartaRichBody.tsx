import { sanitizeWartaHtml } from "@/shared/lib/sanitizeWarta";
import type { WartaArticle } from "../domain/types";

interface WartaRichBodyProps {
  article: Pick<WartaArticle, "body" | "bodyHtml">;
}

export function WartaRichBody({ article }: WartaRichBodyProps) {
  const sanitizedHtml = article.bodyHtml
    ? sanitizeWartaHtml(article.bodyHtml)
    : "";

  if (sanitizedHtml.length > 0) {
    return (
      <div
        className="space-y-6 text-base leading-[1.75] text-ink-muted sm:text-lg [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-hover [&_blockquote]:rounded-[8px] [&_blockquote]:border [&_blockquote]:border-border [&_blockquote]:border-l-4 [&_blockquote]:border-l-brand [&_blockquote]:bg-surface [&_blockquote]:p-6 [&_blockquote]:font-serif [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:leading-relaxed [&_blockquote]:text-ink [&_blockquote_p+p]:mt-3 [&_blockquote_p+p]:font-sans [&_blockquote_p+p]:text-sm [&_blockquote_p+p]:not-italic [&_blockquote_p+p]:text-ink-muted [&_h2]:pt-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:tracking-[-0.015em] [&_h2]:text-ink sm:[&_h2]:text-3xl [&_h3]:pt-2 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-ink sm:[&_h3]:text-2xl [&_hr]:my-8 [&_hr]:border-border [&_img]:my-6 [&_img]:h-auto [&_img]:w-full [&_img]:rounded-[8px] [&_img]:border [&_img]:border-border [&_li]:leading-[1.75] [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML telah disanitasi oleh sanitizeWartaHtml dengan allowlist tag dan URL ketat.
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
    );
  }

  return (
    <div className="space-y-6 text-base leading-[1.75] text-ink sm:text-lg">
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
    </div>
  );
}
