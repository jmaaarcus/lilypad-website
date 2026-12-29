import { ArrowUpRight } from "@phosphor-icons/react";
import { Link } from "react-router";
import { Faq, type FaqItem } from "../components/Faq";
import { Reveal } from "../components/Reveal";
import { CONTACT_EMAIL } from "../content/site";

const SUPPORT_FAQ: FaqItem[] = [
  {
    q: "Where are my notebooks saved?",
    a: "Lilypad saves edits on your device and syncs them through your private iCloud database when you reconnect. Use the same Lilypad and iCloud accounts on each device. Test builds and public releases may use separate iCloud environments.",
  },
  {
    q: "How do I install and update Lilypad on Mac?",
    a: "On an Apple silicon Mac running macOS 15 or later, open Lilypad.dmg and drag Lilypad onto Applications. Wait for the copy to finish, eject the disk image, then open Lilypad from Applications. Lilypad checks for updates automatically. You can also choose Lilypad → Check for Updates… from the menu bar.",
  },
  {
    q: "Can I move a notebook to another Apple ID?",
    a: "Notebooks stay separate between Apple IDs. Export the notebook as a Lilypad Notebook (.llpd) file from the first account, then sign in to the other account and import it.",
  },
  {
    q: "Do I need to cancel Pro?",
    a: "A VietQR pass ends without another payment. If you subscribed through the App Store, open iPad Settings, tap your name and choose Subscriptions → Lilypad Pro. You can cancel there. Deleting the app or your Lilypad account won’t cancel an Apple subscription.",
  },
  {
    q: "I paid but Pro is missing. What should I do?",
    a: "Check that you signed in with the same Lilypad account. Open Settings → Plan → Restore Purchases. If your bank shows a completed VietQR transfer, do not pay again. Email us the order reference, amount and payment time. Never send passwords, one-time codes or full bank details.",
  },
  {
    q: "Where can I request a refund?",
    a: (
      <>
        For App Store purchases, use <a href="https://reportaproblem.apple.com/" className="text-accent underline underline-offset-4">Apple’s refund portal</a>. For a Mac VietQR payment, email <a className="text-accent underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>the developer</a> with your order reference.
      </>
    ),
  },
  {
    q: "How do I delete my account and notebooks?",
    a: (
      <>
        In Lilypad, go to Settings → Account → Delete Account. Export your notebooks first. Deletion removes the account and can erase local and synced notebooks. It does not cancel App Store subscriptions or remove all payment records. The full details are in the{" "}
        <Link to="/privacy" className="text-accent underline underline-offset-4">Privacy Policy</Link>.
      </>
    ),
  },
];

export function Support() {
  return (
    <div className="relative isolate overflow-hidden">
      <div className="page pb-[4.5rem] pt-10 md:pb-24">
        <header className="support-heading">
          <Reveal>
            <h1 className="display title-page max-w-[9ch]">How can we help?</h1>
            <p className="lede mt-6 max-w-[44ch]">
              Tell us what happened, which version of Lilypad you’re using and what you expected to see. Please leave out private notes and account details.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <a className="pill" href={`mailto:${CONTACT_EMAIL}`}>
              Email support <ArrowUpRight size={21} weight="bold" aria-hidden="true" />
            </a>
          </Reveal>
        </header>

        <section aria-labelledby="support-faq-title" className="split mt-[4.5rem] md:mt-24">
          <Reveal>
            <h2 id="support-faq-title" className="display title-section max-w-[11ch]">Common questions</h2>
            <p className="lede mt-5 max-w-[36ch]">Find help with installation, notebook sync and Pro payments.</p>
          </Reveal>
          <Faq items={SUPPORT_FAQ} />
        </section>
      </div>
    </div>
  );
}
