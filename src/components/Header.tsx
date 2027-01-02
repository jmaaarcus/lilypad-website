import { ArrowUpRight } from "@phosphor-icons/react";
import { Link, useLocation } from "react-router";
import { BackHome } from "./BackHome";
import { asset, MAC_DOWNLOAD_URL } from "../content/site";

export function Header() {
  const { pathname, hash } = useLocation();
  const home = pathname === "/";
  return (
    <div id="top" className="product-top">
      <header className="site-header wrap flex items-center justify-between">
        <BackHome />
        <nav className="site-nav flex items-center" aria-label="Main">
          {home ? (
            <a className="navlink" href="#features" aria-current={hash === "#features" ? "location" : undefined}>Features</a>
          ) : (
            <a className="navlink" href={asset("")}>Lilypad</a>
          )}
          {home && <a className="navlink" href="#essay" aria-current={hash === "#essay" ? "location" : undefined}>Essay</a>}
          {home && <a className="navlink hidden md:inline" href="#split-audio" aria-current={hash === "#split-audio" ? "location" : undefined}>Replay</a>}
          <a className="navlink" href={home ? "#pricing" : asset("#pricing")} aria-current={home && hash === "#pricing" ? "location" : undefined}>Pricing</a>
          <Link className="navlink" to="/support" aria-current={pathname.startsWith("/support") ? "page" : undefined}>Support</Link>
          {!home && <a href={MAC_DOWNLOAD_URL} className="outline-link hidden items-center md:inline-flex">
            Download for Mac <ArrowUpRight size={19} weight="bold" aria-hidden="true" />
          </a>}
        </nav>
      </header>
    </div>
  );
}
