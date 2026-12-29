import { Link } from "react-router";
import { SiteFooter } from "./SiteFooter";

export function Footer() {
  return (
    <>
      <nav className="page product-links" aria-label="Legal">
        <Link className="navlink" to="/privacy">Privacy Policy</Link>
        <Link className="navlink" to="/terms">Terms of Service</Link>
      </nav>
      <SiteFooter />
    </>
  );
}
