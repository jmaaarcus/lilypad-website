import { ArrowLeft } from "@phosphor-icons/react";

export function BackHome() {
  return (
    <a className="back-home navlink" href="/#projects" aria-label="Back to homepage">
      <ArrowLeft size={19} weight="bold" aria-hidden />
      <span className="long-label">Back to homepage</span>
      <span className="short-label">Home</span>
    </a>
  );
}
