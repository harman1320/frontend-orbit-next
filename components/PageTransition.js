import { useEffect, useState } from "react";
import { useRouter } from "next/router";

// Thin bar at the top of the screen while a route is loading.
function RouteProgress() {
  const router = useRouter();
  const [state, setState] = useState("idle");

  useEffect(() => {
    let timer;

    const start = (url) => {
      // ignore hash-only changes (e.g. the "#features" link)
      if (typeof url === "string" && url.split("#")[0] === router.asPath.split("#")[0]) {
        return;
      }
      clearTimeout(timer);
      setState("loading");
    };

    const finish = () => {
      clearTimeout(timer);
      setState((current) => (current === "loading" ? "done" : current));
      timer = setTimeout(() => setState("idle"), 700);
    };

    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", finish);
    router.events.on("routeChangeError", finish);

    return () => {
      clearTimeout(timer);
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", finish);
      router.events.off("routeChangeError", finish);
    };
  }, [router]);

  return <div className="route-progress" data-state={state} aria-hidden="true" />;
}

// Fades each new page in. Keyed by path (without query/hash) so tab or
// filter changes on the same page do not replay the animation.
export default function PageTransition({ children }) {
  const router = useRouter();
  const key = router.asPath.split(/[?#]/)[0];

  return (
    <>
      <RouteProgress />
      <div key={key} className="page-transition">
        {children}
      </div>
    </>
  );
}
