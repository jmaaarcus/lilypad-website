import { ArrowLeft } from "@phosphor-icons/react";

export function BackHome() {
  return (
    <a className="back-home navlink" href="/#projects">
      <ArrowLeft size={19} weight="bold" aria-hidden />
      <span>Back to homepage</span>
    </a>
  );
}
