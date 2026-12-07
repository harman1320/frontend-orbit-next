import Link from "next/link";

import HomeNavbar from "@/components/HomeNavbar";
import Footer from "@/components/Footer";
import GalaxyCanvas from "@/components/GalaxyCanvas";
import Reveal from "@/components/Reveal";

// Each feature is written like an entry in a commit history.
const FEATURES = [
  {
    title: "Create and organise repositories",
    text: "Start a public or private repository in seconds, then browse its files and read source code with syntax highlighting.",
    branch: "main",
  },
  {
    title: "Track issues next to your code",
    text: "Open, edit and close issues for bugs, ideas and tasks, right beside the repository they belong to.",
    branch: "issues",
  },
  {
    title: "Find anything from anywhere",
    text: "Search every repository by name or by owner without leaving the page you are on.",
    branch: "search",
  },
  {
    title: "A profile that shows your work",
    text: "Keep your repositories and details on a profile page that you control and can update at any time.",
    branch: "profile",
  },
  {
    title: "Learn with the community",
    text: "Follow Orbit events and bootcamps that help new contributors get comfortable with open-source workflows.",
    branch: "events",
  },
];

const COMMITS = [
  { msg: "Add orbital search to navbar", hash: "a3f9c1e", tone: "green" },
  { msg: "Fix login redirect on refresh", hash: "7be21d0", tone: "blue" },
  { msg: "Merge feat/profile into main", hash: "c40a9f2", tone: "purple" },
];

const Home = () => {
  return (
    <div className="home-page">
      <HomeNavbar />

      <main>
        {/* ---------- HERO ---------- */}
        <section className="orbit-hero">
          <div className="orbit-sky" aria-hidden="true">
            <GalaxyCanvas className="orbit-sky-canvas" />
          </div>

          <div className="container orbit-hero-container">
            <div className="orbit-hero-content">
              <h1 className="orbit-hero-title">
                <span className="hero-line" style={{ "--d": "0.15s" }}>
                  Every commit
                </span>
                <span className="hero-line" style={{ "--d": "0.27s" }}>
                  stays in orbit.
                </span>
              </h1>

              <p className="orbit-hero-description hero-rise" style={{ "--d": "0.5s" }}>
                Orbit is version control built for developers. Host your
                repositories, track issues and keep your team's history in one
                place, close enough to reach and calm enough to trust.
              </p>

              <div
                className="orbit-hero-actions hero-rise"
                style={{ "--d": "0.65s" }}
              >
                <Link href="/signup" className="btn orbit-primary-button">
                  Get started
                </Link>
                <Link href="/auth" className="btn orbit-secondary-button">
                  Sign in
                </Link>
              </div>

              <p className="orbit-hero-note hero-rise" style={{ "--d": "0.8s" }}>
                A modern platform built for developers and open-source communities.
              </p>
            </div>

            {/* quiet product glimpse */}
            <div className="orbit-hero-panel" aria-hidden="true">
              <div className="panel-head">
                <span className="panel-repo">orbit / nebula-ui</span>
                <span className="panel-branch">main</span>
              </div>

              <ul className="panel-commits">
                {COMMITS.map((commit, index) => (
                  <li
                    key={commit.hash}
                    className={`tone-${commit.tone}`}
                    style={{ "--i": index }}
                  >
                    <span className="panel-node" />
                    <span className="panel-msg">{commit.msg}</span>
                    <code>{commit.hash}</code>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="orbit-hero-fade" aria-hidden="true" />
        </section>

        {/* ---------- FEATURES ---------- */}
        <section className="orbit-features" id="features">
          <div className="container">
            <div className="orbit-features-layout">
              <Reveal className="orbit-features-intro">
                <h2 className="orbit-section-title">
                  Your code. Your projects. Your orbit.
                </h2>
                <p className="orbit-section-description">
                  From the first commit to the hundredth contributor, Orbit
                  keeps the essentials together so you can spend your time
                  building instead of juggling tools.
                </p>
              </Reveal>

              <ol className="orbit-log">
                {FEATURES.map((feature, index) => (
                  <Reveal
                    as="li"
                    key={feature.title}
                    className="orbit-log-item"
                    delay={index * 60}
                  >
                    <span className="orbit-log-node" aria-hidden="true" />
                    <div className="orbit-log-body">
                      <h3>{feature.title}</h3>
                      <p>{feature.text}</p>
                      <span className="orbit-log-branch">{feature.branch}</span>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ---------- CALL TO ACTION ---------- */}
        <section className="orbit-cta">
          <div className="orbit-cta-rings" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <Reveal className="container orbit-cta-inner">
            <h2 className="orbit-section-title">Start your first repository.</h2>
            <p className="orbit-section-description">
              Create an account, set up a repository and start tracking issues.
              It only takes a minute.
            </p>
            <div className="orbit-hero-actions justify-content-center">
              <Link href="/signup" className="btn orbit-primary-button">
                Create your account
              </Link>
              <Link href="/auth" className="btn orbit-secondary-button">
                Sign in
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
