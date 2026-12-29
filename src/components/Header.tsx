import { ArrowUpRight } from "@phosphor-icons/react";
import { Link, useLocation } from "react-router";
import { asset, MAC_DOWNLOAD_URL } from "../content/site";

export function Header() {
  const { pathname, hash } = useLocation();
  const home = pathname === "/";
  return (
    <div className="product-top">
      <header className="site-header wrap flex items-center justify-between">
        <a className="brand flex items-center" href="/#projects/lilypad" aria-label="jmaaarcus, back to portfolio">
          <img src={asset("brand/portfolio.svg")} width={39} height={39} alt="" />
          jmaaarcus
        </a>
        <nav className="site-nav flex items-center" aria-label="Main">
          {home ? (
            <Link className="navlink" to="/#features" aria-current={hash === "#features" ? "location" : undefined}>Features</Link>
          ) : (
            <Link className="navlink" to="/">Lilypad</Link>
          )}
          <Link className="navlink" to="/#pricing" aria-current={home && hash === "#pricing" ? "location" : undefined}>Pricing</Link>
          <Link className="navlink" to="/support" aria-current={pathname.startsWith("/support") ? "page" : undefined}>Support</Link>
          {!home && <a href={MAC_DOWNLOAD_URL} className="outline-link hidden items-center md:inline-flex">
            Download for Mac <ArrowUpRight size={19} weight="bold" aria-hidden="true" />
          </a>}
        </nav>
      </header>
    </div>
  );
}
