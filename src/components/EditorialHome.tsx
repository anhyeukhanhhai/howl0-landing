import Link from "next/link";
import { OpeningHoverGlow } from "@/components/OpeningHoverGlow";
import { TypingHeadline } from "@/components/TypingHeadline";
import { FeatureShowcase } from "@/components/FeatureShowcase";
import { EditorialCta } from "@/components/EditorialHeader";
import { editorialHome } from "@/lib/editorial-home";
import { localePath, type Locale } from "@/lib/i18n";
import "@/app/editorial-home.css";
import "@/app/editorial-story.css";

export function EditorialHome({ locale }: { locale: Locale }) {
  const copy = editorialHome[locale];
  return (
    <main id="main" className="para-editorial">
      <section className="ed-opening" aria-labelledby="ed-title">
        <OpeningHoverGlow />
        <div className="ed-wrap ed-opening-content">
          <TypingHeadline
            key={locale}
            headline={copy.headline}
            lead={copy.lead}
            endings={copy.endings}
            locale={locale}
          />
          <p>{copy.summary}</p>
          <EditorialCta locale={locale} />
        </div>
      </section>
      <FeatureShowcase locale={locale} />
      <section className="ed-belief ed-wrap" aria-labelledby="ed-belief-title">
        <h2 id="ed-belief-title">
          {copy.belief[0]}
          <br />
          <span>{copy.belief[1]}</span>
        </h2>
      </section>
      <section
        id="waitlist"
        className="ed-close ed-wrap"
        aria-labelledby="ed-close-title"
      >
        <h2 id="ed-close-title">{copy.close}</h2>
        <EditorialCta locale={locale} />
      </section>
      <footer className="ed-footer ed-wrap">
        <span>© {new Date().getFullYear()} PARA Music</span>
        <Link href={localePath(locale, "/product")}>{copy.explore}</Link>
      </footer>
    </main>
  );
}
