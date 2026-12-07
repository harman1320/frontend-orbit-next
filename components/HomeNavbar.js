import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import ThemeToggle from "@/components/ThemeToggle";
import { ORBIT_LOGO as orbitGit } from "@/constants/assets";

const HomeNavbar = () => {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Frosted background once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating.
  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    router.events.on("hashChangeStart", close);
    return () => {
      router.events.off("routeChangeStart", close);
      router.events.off("hashChangeStart", close);
    };
  }, [router]);

  return (
    <nav
      className={`orbit-home-navbar${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
    >
      <div className="orbit-home-navbar-inner">
        <Link href="/" className="orbit-home-brand">
          <img src={orbitGit} alt="Orbit logo" className="orbit-home-logo" />
          <span>Orbit</span>
        </Link>

        <div className="orbit-home-menu" id="orbitHomeMenu">
          <div className="orbit-home-links">
            <Link href="/#features" className="orbit-nav-link">
              Features
            </Link>
            <Link href="/auth" className="orbit-nav-link">
              Sign in
            </Link>
          </div>

          <div className="orbit-home-actions">
            <ThemeToggle />
            <Link href="/signup" className="orbit-signup-button">
              Sign up
            </Link>
          </div>
        </div>

        <button
          className="orbit-navbar-toggler"
          type="button"
          aria-expanded={open}
          aria-controls="orbitHomeMenu"
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>
    </nav>
  );
};

export default HomeNavbar;
