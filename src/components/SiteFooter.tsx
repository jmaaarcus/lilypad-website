import { CONTACT_EMAIL } from "../content/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="site-footer">
      <div className="wrap">
        <span>Anh Quốc Võ 2026</span>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
