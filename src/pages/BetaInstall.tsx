import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react";
import { Link } from "react-router";
import { TESTFLIGHT_URL } from "../content/site";

export function BetaInstall() {
  return (
    <div className="page pb-[4.5rem] pt-10 md:pb-24">
      <header className="mt-4 border-b border-line pb-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 transition-colors hover:text-accent"><ArrowLeft size={15} aria-hidden="true" /> Back to Lilypad</Link>
        <h1 className="display title-page mt-5 max-w-[16ch]">Get the iPad beta with TestFlight</h1>
        <p className="lede mt-5 max-w-[52ch]">Want to try the new stuff early? Give it two or three minutes and you’re in.</p>
        <a href={TESTFLIGHT_URL} className="pill mt-8">
          Join the beta <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <p className="mt-3 text-sm text-ink-3">Open this page on the iPad you’ll use for testing.</p>
      </header>

      <article className="prose-legal mt-10 min-w-0">
        <h2>What you’ll need</h2>
        <ul>
          <li>An <strong>iPad running iPadOS 18 or later</strong>. Check Settings → General → About. This beta is for iPad only. You can get the Mac version on the <Link to="/">Lilypad homepage</Link>.</li>
          <li>An <strong>Apple Account</strong> signed in to the App Store on that iPad.</li>
          <li>A reliable internet connection.</li>
        </ul>

        <h2>1. Get TestFlight</h2>
        <ol>
          <li>Open the <strong>App Store</strong> on your iPad.</li>
          <li>Search for <strong>TestFlight</strong>. Look for the blue propeller icon and Apple as the developer.</li>
          <li>Tap <strong>Get</strong>.</li>
        </ol>
        <blockquote>Already got TestFlight? Skip to the next step.</blockquote>

        <h2>2. Open your invite</h2>
        <ol>
          <li>On your iPad, tap <a href={TESTFLIGHT_URL}>Join the beta</a>.</li>
          <li>Tap <strong>View in TestFlight</strong>.</li>
          <li>TestFlight will open the Lilypad beta page.</li>
        </ol>
        <blockquote>On a computer? Send this page to your iPad and open it there.</blockquote>

        <h2>3. Accept and install</h2>
        <ol>
          <li>In TestFlight, tap <strong>Accept</strong>.</li>
          <li>Tap <strong>Install</strong> and let the download finish.</li>
          <li>Look for Lilypad on your Home Screen. The little <strong>orange dot</strong> next to its name means you’re running the beta.</li>
        </ol>
        <p>You’re good to go. Open Lilypad and start writing.</p>

        <h2>Stay up to date</h2>
        <ul>
          <li>Allow TestFlight notifications to hear about new builds.</li>
          <li>To update manually, open <strong>TestFlight → Lilypad → Update</strong>.</li>
          <li>For automatic updates, open <strong>TestFlight → Lilypad</strong> and turn on <strong>Automatic Updates</strong>.</li>
          <li>Check <strong>What to Test</strong> in TestFlight to see what’s new.</li>
        </ul>
        <blockquote>Updating to a new beta keeps your existing data.</blockquote>

        <h2>Send feedback or report a bug</h2>
        <h3>Send a screenshot</h3>
        <ol>
          <li>On an iPad without a Home button, press the top button and either volume button together. On other iPads, press the top and Home buttons together.</li>
          <li>Tap the screenshot thumbnail, then choose <strong>Share Beta Feedback</strong>.</li>
          <li>Describe what you were doing and what went wrong, then tap <strong>Submit</strong>.</li>
        </ol>
        <h3>Use TestFlight</h3>
        <p>Go to <strong>TestFlight → Lilypad → Send Beta Feedback</strong>.</p>
        <p>If Lilypad crashes, you may see a prompt the next time you open it. Choose <strong>Share</strong> if you’d like to send a crash report.</p>
        <p>Here’s what helps us track down a bug.</p>
        <ul>
          <li>What you were doing, like writing with Apple Pencil and then searching your notes.</li>
          <li>What you expected and what actually happened.</li>
          <li>Whether it happens again and the steps that trigger it.</li>
        </ul>

        <h2>A few things to keep in mind</h2>
        <ul>
          <li><strong>Betas can have bugs.</strong> Export important notes or check that iCloud has synced them.</li>
          <li><strong>Each build expires after 90 days.</strong> After that, it won’t open. Check TestFlight for the latest build.</li>
          <li>When Lilypad launches on the App Store, you can install the public version to replace the beta.</li>
          <li>The developer may receive your Apple Account email address, device details, iPadOS version, crash reports and feedback. Apple may hide your email if you join through a public link.</li>
        </ul>

        <h2>Leave the beta</h2>
        <p>Open <strong>TestFlight → Lilypad → Stop Testing</strong>. You can then delete the app if you want to.</p>
        <blockquote>Deleting the app can erase unsynced notes. Export your work or check iCloud first.</blockquote>

        <h2>Troubleshooting</h2>
        <table>
          <thead><tr><th>Issue</th><th>What to do</th></tr></thead>
          <tbody>
            <tr><td><strong>“This beta is full”</strong></td><td>All testing spots are taken. Try again later.</td></tr>
            <tr><td><strong>“This beta isn’t accepting any new testers”</strong></td><td>The invite is closed for now. Check with the person who shared it.</td></tr>
            <tr><td><strong>No Install button</strong></td><td>Make sure TestFlight is installed, then reopen the invite in Safari on your iPad.</td></tr>
            <tr><td><strong>Incompatible device</strong></td><td>You’ll need iPadOS 18 or later. Go to Settings → General → Software Update.</td></tr>
            <tr><td><strong>Download stuck</strong></td><td>Check your connection and available iPad storage, then try again in TestFlight.</td></tr>
            <tr><td><strong>Build expired</strong></td><td>Open TestFlight and install the latest build.</td></tr>
            <tr><td><strong>Wrong Apple Account</strong></td><td>TestFlight uses your App Store account. Check Settings → [your name] → Media &amp; Purchases.</td></tr>
          </tbody>
        </table>
        <p>Thanks for giving Lilypad a spin.</p>
      </article>
    </div>
  );
}
