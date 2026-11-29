import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { CompassMenu } from "./nav/CompassMenu";

/**
 * Top bar: the NP logo (home link) and the compass that opens the site
 * navigation (same at every screen size). Always transparent, with no bar or
 * blur behind it, so the page runs edge to edge; the logo and compass simply
 * float at the top while the page scrolls under them.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20">
      {/* Desktop: the logo and compass sit on the side rails, in the margins beside the content column. */}
      <div className="container-page flex h-header items-center justify-between gap-4 lg:max-w-none lg:px-rail">
        <Link href="/" aria-label={`${site.name}, home`} className="logo-glitch inline-flex min-h-11 min-w-11 items-center justify-center">
          {/* The NP mark alone; the link's label carries the name for screen readers. */}
          <Image src="/brand/np-mark-white.svg" alt="" width={34} height={26} priority />
        </Link>
        <div className="flex shrink-0 items-center gap-3">
          <CompassMenu />
        </div>
      </div>
    </header>
  );
}
