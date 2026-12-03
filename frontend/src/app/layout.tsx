import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getServerI18n } from "@/i18n/server";
import { AppToaster } from "@/components/layout/AppToaster";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: {
      default: t("meta.title"),
      template: `%s · ${t("brand.name")}`,
    },
    description: t("meta.description"),
    applicationName: t("brand.name"),
  };
}

export const viewport: Viewport = {
  themeColor: "#142C3E",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, dir, t } = await getServerI18n();

  return (
    <html lang={locale} dir={dir} className={`${manrope.variable} ${plexArabic.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          {t("common.skipToContent")}
        </a>
        <I18nProvider initialLocale={locale}>
          {children}
          <AppToaster />
        </I18nProvider>
      </body>
    </html>
  );
}
