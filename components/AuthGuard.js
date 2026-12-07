import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import { useAuth } from "@/context/AuthContext";

// Pages anyone can open without being logged in.
const PUBLIC_PATHS = ["/", "/auth", "/signup"];

/**
 * Client-side route protection (this is what Routes.jsx's useEffect did):
 *  - restores the logged-in user from localStorage
 *  - sends logged-out visitors to "/" when they open a protected page
 *  - sends logged-in users away from the login page to the dashboard
 */
export default function AuthGuard({ children }) {
  const { currentUser, setCurrentUser } = useAuth();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  const isPublic = PUBLIC_PATHS.includes(router.pathname);

  useEffect(() => {
    if (!router.isReady) return;

    const userId = localStorage.getItem("id");

    if (userId && !currentUser) {
      setCurrentUser(userId);
    }

    setAllowed(Boolean(userId));

    if (!userId && !PUBLIC_PATHS.includes(router.pathname)) {
      router.replace("/");
    }

    if (userId && router.pathname === "/auth") {
      toast.success("You are logged in!");
      router.push("/dashboard");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, router.isReady, router.pathname]);

  // Public pages are always rendered (so "/" stays server-rendered).
  // Protected pages wait until we know a user is logged in.
  if (!isPublic && !allowed) return null;

  return children;
}
