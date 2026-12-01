import { socialService } from "@/lib/services/socialService";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import BackToTop from "@/components/public/BackToTop";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const socialLinks = await socialService.getAllSocialLinks();

  return (
    <>
      <Header />
      {children}
      <Footer socialLinks={socialLinks} />
      <BackToTop />
    </>
  );
}
