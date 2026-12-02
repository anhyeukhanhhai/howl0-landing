import { PRODUCT_URL } from "@/lib/product";
import { editorialHome } from "@/lib/editorial-home";
import { content, homeHref, type Locale } from "@/lib/i18n";
import "@/app/editorial-home.css";

export function EditorialCta({ locale }: { locale: Locale }) {
  return (
    <a className="ed-button" href={PRODUCT_URL}>
      {editorialHome[locale].cta}
      <img
        src="/brand/para/homepage/arrow-right.svg"
        alt=""
        width={20}
        height={20}
      />
    </a>
  );
}

export function EditorialHeader({
  locale,
  languageHref,
}: {
  locale: Locale;
  languageHref: string;
}) {
  const navigation = content[locale].navigation;
  const alternate = locale === "en" ? "vi" : "en";
  return (
    <header className="ed-header">
      <nav className="ed-wrap ed-nav" aria-label={navigation.label}>
        <a
          className="ed-brand"
          href={homeHref(locale)}
          aria-label={navigation.homeLabel}
        >
          <img
            src="/brand/para/homepage/para-horizontal-black.svg"
            alt="PARA"
            width={1106}
            height={300}
          />
        </a>
        <div className="ed-nav-actions">
          <a className="ed-nav-story" href="#how-it-works">
            {editorialHome[locale].story}
          </a>
          <a
            className="ed-language"
            href={languageHref}
            hrefLang={alternate}
            lang={alternate}
            aria-label={navigation.languageLabel}
          >
            {alternate.toUpperCase()}
          </a>
          <EditorialCta locale={locale} />
        </div>
      </nav>
    </header>
  );
}
