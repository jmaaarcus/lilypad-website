import { ArrowLeft } from "@phosphor-icons/react";
import { Link } from "react-router";
import { MAC_DOWNLOAD_URL } from "../content/site";
import { Logo } from "./Logo";

const LINKS = [
  { to: "/#features", label: "Features" },
  { to: "/#pricing", label: "Pricing" },
  { to: "/support", label: "Support" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="page flex h-16 items-center justify-between gap-2 sm:gap-6">
        <div className="flex items-center gap-2 sm:gap-4">
          <a
            href="/#du-an/lilypad"
            aria-label="Back to portfolio"
            title="Back to portfolio"
            className="-ml-2 inline-flex h-10 items-center gap-2 rounded-[10px] px-2 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            <span className="hidden md:inline">Portfolio</span>
          </a>
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <Logo className="max-[390px]:[&_span]:hidden" />
        </div>
        <nav aria-label="Main">
          <ul className="flex items-center gap-0 text-[0.8125rem] font-medium sm:gap-1 sm:text-sm">
            {LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="rounded-[10px] px-1.5 py-2 text-ink-2 sm:px-3 transition-colors hover:bg-surface-2 hover:text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a href={MAC_DOWNLOAD_URL} className="btn btn-primary hidden h-10 px-4 text-sm lg:inline-flex">Download for Mac</a>
      </div>
    </header>
  );
}
