import { WHATSAPP_LINK } from "@/lib/site";

/**
 * Slim site-wide bar prompting bulk-order enquiries. Links to the WhatsApp
 * click-to-chat short link.
 */
export function AnnouncementBar() {
  const linkClass =
    "font-medium text-chrome underline underline-offset-4 decoration-chrome/60 transition-colors hover:text-foreground hover:decoration-foreground focus-visible:outline-none";

  return (
    <div className="border-b border-border bg-surface/60">
      <p className="mx-auto max-w-6xl px-4 py-2 text-center text-xs text-muted-foreground sm:text-sm">
        Christmas delivery: order by{" "}
        <strong className="text-foreground">18 Dec</strong> for standard, or{" "}
        <strong className="text-foreground">22 Dec by 12pm</strong> for Royal Mail
        Guaranteed Next Day.{" "}
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Bulk order? Message us &rarr;
        </a>
      </p>
    </div>
  );
}
