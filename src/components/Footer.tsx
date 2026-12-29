import { Link } from "react-router";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";

export function Footer() {
  return (
    <>
      <nav className="page product-links" aria-label="Lilypad resources">
        <Logo />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link className="navlink" to="/#good-to-know">Questions</Link>
          <Link className="navlink" to="/support">Support</Link>
          <Link className="navlink" to="/privacy">Privacy</Link>
          <Link className="navlink" to="/terms">Terms</Link>
        </div>
      </nav>
      <SiteFooter />
    </>
  );
}
