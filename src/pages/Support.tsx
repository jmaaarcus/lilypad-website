import { Link } from "react-router";
import { MAC_VERSION } from "../content/site";

export function Support() {
  return (
    <section className="page split py-12 md:py-20" aria-labelledby="support-title">
      <h1 id="support-title" className="display title-section">Lilypad support</h1>
      <article className="prose-legal min-w-0">
        <h2>Install and update</h2>
        <p>Lilypad {MAC_VERSION} for Mac requires Apple silicon and macOS 15 or later. Open Lilypad.dmg, drag Lilypad to Applications, then eject the disk image. To update, choose Lilypad → Check for Updates.</p>
        <p>Testing on an iPad? Follow the <Link to="/installation-beta">TestFlight guide</Link>.</p>

        <h2>Sync or move a notebook</h2>
        <p>Sign in to the same Lilypad and iCloud accounts on each device. Edits sync through your private iCloud database when you reconnect. Test builds and public releases may use separate iCloud environments.</p>
        <p>To switch Apple Accounts, export a Lilypad Notebook (.llpd) file, sign in to the other account, then import it.</p>

        <h2>Restore Pro</h2>
        <p>Sign in with the account you used to pay and open Settings → Plan → Restore Purchases. If your bank confirmed a VietQR payment, don’t pay again. Send the order reference, amount, and payment time to the email below. Never include passwords, one-time codes, or full bank details.</p>

        <h2>Subscriptions and refunds</h2>
        <p>VietQR passes expire automatically. To cancel an Apple subscription, open iPad Settings, tap your name, then choose Subscriptions → Lilypad Pro. Deleting the app or your account won’t cancel it.</p>
        <p>For App Store refunds, use <a href="https://reportaproblem.apple.com/">Apple’s refund portal</a>. For a Mac payment, include your order reference in your refund request.</p>

        <h2>Delete your account</h2>
        <p>Export any notebooks you want to keep first. Then choose Settings → Account → Delete Account. This can erase local and synced notebooks. The <Link to="/privacy">Privacy Policy</Link> explains which records may remain.</p>
      </article>
    </section>
  );
}
