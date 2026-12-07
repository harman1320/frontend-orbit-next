import Head from "next/head";
import { ToastContainer } from "react-toastify";

import "bootstrap/dist/css/bootstrap.min.css";
import "@/styles/theme.css";
import "@/styles/index.css";
import "@/styles/ThemeToggle.css";
import "@/styles/HomeNavbar.css";
import "@/styles/Footer.css";
import "@/styles/Home.css";
import "@/styles/Navbar.css";
import "@/styles/Dashboard.css";
import "@/styles/auth.css";
import "@/styles/Profile.css";
import "@/styles/RepoDetails.css";
import "@/styles/EventDetails.css";
import "@/styles/CreateRepository.css";
import "@/styles/UpdateProfile.css";
import "@/styles/DeleteProfile.css";
import "@/styles/RepositorySettings.css";
import "@/styles/CreateIssue.css";
import "@/styles/DeleteIssueButton.css";
import "@/styles/IssueDetails.css";
import "@/styles/UpdateIssue.css";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import AuthGuard from "@/components/AuthGuard";
import PageTransition from "@/components/PageTransition";

// Toasts follow the active theme.
function ThemedToasts() {
  const { theme } = useTheme();
  return <ToastContainer theme={theme} />;
}

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>OrbitGit</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" type="image/svg+xml" href="/images/orbitGit-logo.svg" />
      </Head>

      <ThemeProvider>
        <AuthProvider>
          <AuthGuard>
            <PageTransition>
              <Component {...pageProps} />
            </PageTransition>
          </AuthGuard>
          <ThemedToasts />
        </AuthProvider>
      </ThemeProvider>
    </>
  );
}
