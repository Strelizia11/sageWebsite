import Link from "next/link";
import { Header } from "@/components/header";
import { FULL_NAME } from "@/lib/domain";
import { settings } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await settings();
  return (
    <div className="public-site">
      <Header logo={s.logo_id ? `/api/media/${s.logo_id}` : undefined} />
      <main id="main">{children}</main>
      <footer>
        <div className="wrap footer-grid">
          <div>
            <div className="footer-brand">
              <img
                src={
                  s.logo_id ? `/api/media/${s.logo_id}` : "/udd-sage-logo.png"
                }
                alt=""
                width={52}
                height={52}
                loading="lazy"
              />
              UDD <span>/</span> SAGE
            </div>
            <p>{FULL_NAME}</p>
          </div>
          <div>
            <p className="eyebrow">EXPLORE</p>
            <Link href="/about">Our Organization</Link>
            <Link href="/officers">Our Leadership</Link>
            <Link href="/members">Our Community</Link>
          </div>
          <div>
            <p className="eyebrow">STAY CONNECTED</p>
            <Link href="/news">News & Announcements</Link>
            <Link href="/contact">Contact Us</Link>
            <Link href="/admin">Administrator Sign In</Link>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} UDD-SAGE</span>
          <span>United in purpose. Growing in excellence.</span>
        </div>
      </footer>
    </div>
  );
}
