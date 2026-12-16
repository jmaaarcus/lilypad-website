import { Link } from "react-router";
import { AppleLogo } from "@phosphor-icons/react";
import { APP_STORE_URL, CTA_LABEL } from "../content/site";

export function AppStoreButton({ className = "" }: { className?: string }) {
  const style = `btn btn-primary h-12 px-3 text-sm ${className}`;
  if (!APP_STORE_URL) {
    return (
      <Link to="/installation-beta" className={style} hrefLang="vi">
        <AppleLogo size={18} weight="fill" aria-hidden="true" />
        iPad beta guide
      </Link>
    );
  }
  return (
    <a href={APP_STORE_URL} className={style}>
      <AppleLogo size={18} weight="fill" aria-hidden="true" />
      {CTA_LABEL}
    </a>
  );
}
