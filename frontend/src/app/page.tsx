import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Hero } from "@/components/landing/Hero";
import { Impact } from "@/components/landing/Impact";
import { About } from "@/components/landing/About";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ForOrganizations } from "@/components/landing/ForOrganizations";
import { CampaignsSection } from "@/components/landing/CampaignsSection";
import { Contact, FinalCta } from "@/components/landing/Contact";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Impact />
        <About />
        <HowItWorks />
        <ForOrganizations />
        <CampaignsSection />
        <Contact />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
