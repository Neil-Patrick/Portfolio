"use client";

import { Check, Copy, Mail } from "lucide-react";
import { usePagePath } from "@/lib/use-page-path";
import { useEffect, useState } from "react";
import { getSection, site } from "@/content/site";
import { NEW_TAB_NOTE, linkTarget } from "@/lib/links";
import { ContactIcon, Icon } from "./icons";
import { DecodeText } from "./motion/DecodeText";
import { ArrowLink } from "./Section";

const { heading, lead } = site.collaborate;
const emailLink = site.contactLinks.find((link) => link.label === "Email")!;
const linkedIn = site.contactLinks.find((link) => link.label === "LinkedIn")!;
const address = emailLink.href.replace(/^mailto:/, "");
const contact = getSection("contact");

const secondary =
  "btn-chip inline-flex min-h-11 items-center gap-2 border border-line-strong py-2 pr-5 pl-4 hud-label text-sm";

/**
 * "Let's Build", the call to action that opens the footer on every page but
 * Contact (which is the full version of it): one line on what I'm open to,
 * then the ways to reach me: email (or copy the address), LinkedIn, and the
 * Contact page. Open layout: no panel, just the content on the background,
 * centred on a full screen of its own with a large heading.
 */
export function FooterCta() {
  const onContactPage = usePagePath() === contact.href;
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  // "Copied" turns back into "Copy Email" after a moment.
  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = setTimeout(() => setCopyState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  // The Contact page is the full version of this, so it isn't repeated there.
  if (onContactPage) return null;

  return (
    // The full screen is the section itself (and #contact): a jump here fills the window
    // exactly, so the footer below stays out of view until you scroll on.
    <section id="contact" aria-labelledby="contact-heading" className="screen-section items-center text-center">
      {/* Hovering the heading stretches its rule and flickers it once (hover-heading). */}
      <div className="hover-heading flex flex-col items-center">
        <span aria-hidden data-rule className="mb-8 block h-0.5 w-12 bg-accent" />
        <h2 id="contact-heading" className="font-display text-closing font-bold text-balance">
          <DecodeText text={heading} inView />
        </h2>
      </div>
      <p className="mt-6 max-w-prose text-lg text-ink-muted sm:text-xl">{lead}</p>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {/* The glow sits on a wrapper: the notch (clip-path) would cut it off the link itself. */}
        <span className="glow-accent inline-flex">
          <a
            href={emailLink.href}
            className="btn-primary inline-flex min-h-11 items-center gap-2 px-6 py-2 hud-label text-base"
          >
            <Icon icon={Mail} />
            Email Me
          </a>
        </span>
        <button type="button" onClick={copyEmail} className={secondary}>
          <Icon icon={copyState === "copied" ? Check : Copy} />
          {copyState === "copied" ? "Copied" : "Copy Email"}
        </button>
        <a href={linkedIn.href} {...linkTarget(linkedIn.href)} className={secondary}>
          <ContactIcon label={linkedIn.label} mono />
          {linkedIn.label}
          <span className="sr-only">{NEW_TAB_NOTE}</span>
        </a>
        <ArrowLink href={contact.href} label={contact.cta} />
      </div>

      <p role="status" data-testid="copy-status" className="mt-3 min-h-6 text-sm text-ink-muted">
        {copyState === "copied" && "Email address copied."}
        {copyState === "failed" && `Couldn't copy. The address is ${address}.`}
      </p>
    </section>
  );
}
