import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";

import ThemeToggle from "@/components/ThemeToggle";
import { searchRepositories } from "@/api";
import {
  ORBIT_LOGO as orbitGit,
  PROFILE_PIC as profilePic,
} from "@/constants/assets";

export default function Navbar({
  setSearchQuery,
  showSearchBox = true,
}) {
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [currentUserName, setCurrentUserName] = useState("Your profile");

  // localStorage only exists in the browser, so read it after mount.
  useEffect(() => {
    setCurrentUserName(localStorage.getItem("name") || "Your profile");
  }, []);

  // Initialize Bootstrap tooltip and profile dropdown.
  // Bootstrap's JS touches `window`, so it is loaded on the client only.
  useEffect(() => {
    let cancelled = false;
    let tooltips = [];
    let dropdowns = [];

    const initBootstrap = async () => {
      const [{ default: Tooltip }, { default: Dropdown }] = await Promise.all([
        import("bootstrap/js/dist/tooltip"),
        import("bootstrap/js/dist/dropdown"),
      ]);

      if (cancelled) return;

      tooltips = [
        ...document.querySelectorAll('[data-bs-toggle="tooltip"]'),
      ].map((element) => new Tooltip(element));

      dropdowns = [
        ...document.querySelectorAll('[data-bs-toggle="dropdown"]'),
      ].map((element) => new Dropdown(element));
    };

    initBootstrap();

    return () => {
      cancelled = true;
      tooltips.forEach((tooltip) => tooltip.dispose());
      dropdowns.forEach((dropdown) => dropdown.dispose());
    };
  }, []);

  // Search repositories through the backend.
  useEffect(() => {
    const searchText = query.trim();

    if (searchText.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setSearchResults([]);
        setSearchLoading(false);
        return;
      }

      try {
        setSearchLoading(true);

        const data = await searchRepositories(searchText, controller.signal);

        setSearchResults(data.repositories || []);
      } catch (error) {
        if (
          error.code !== "ERR_CANCELED" &&
          error.name !== "CanceledError"
        ) {
          console.error("Repository search error:", error);
          setSearchResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSearchChange = (value) => {
    setQuery(value);
    setShowResults(true);

    // Keep the existing Dashboard search filter working.
    setSearchQuery?.(value);
  };

  const handleRepositoryClick = (repositoryId) => {
    setShowResults(false);
    setQuery("");
    setSearchResults([]);
    setSearchQuery?.("");

    router.push(`/repo/${repositoryId}`);
  };

  const clearSearch = () => {
    setQuery("");
    setSearchResults([]);
    setShowResults(false);
    setSearchQuery?.("");
  };

  return (
    <nav className="navbar navbar-dark orbit-navbar">
      <div className="container-fluid navbar-container">

        {/* LEFT: LOGO AND DASHBOARD */}
        <div className="navbar-logo">
          <Link href="/dashboard" className="navbar-brand">
            <img
              src={orbitGit}
              alt="Orbit logo"
              className="logo"
            />

            <span className="navbar-dashboard-text">
              Dashboard
            </span>
          </Link>
        </div>

        {/* CENTER: REPOSITORY SEARCH */}
        {showSearchBox && (
          <div className="navbar-search">
            <div className="input-group navbar-search-group">
              <span className="input-group-text search-icon">
                <SearchIcon />
              </span>

              <input
                type="text"
                className="form-control search-input"
                placeholder="Search repositories and owners..."
                aria-label="Search repositories"
                value={query}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                onFocus={() => setShowResults(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setShowResults(false);
                  }
                }}
              />

              {query && (
                <button
                  type="button"
                  className="search-clear-button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  <CloseIcon />
                </button>
              )}
            </div>

            {/* SEARCH RESULTS */}
            {showResults && query.trim().length >= 2 && (
              <div className="repo-search-dropdown">

                <div className="search-dropdown-heading">
                  <span>Repositories</span>

                  {!searchLoading && (
                    <span className="search-result-count">
                      {searchResults.length}
                    </span>
                  )}
                </div>

                {searchLoading ? (
                  <div className="search-message">
                    <span className="search-spinner" />
                    Searching repositories...
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="search-results-list">
                    {searchResults.map((repo) => (
                      <button
                        type="button"
                        key={repo._id}
                        className="search-result-item"
                        onClick={() =>
                          handleRepositoryClick(repo._id)
                        }
                      >
                        <div className="search-result-icon">
                          {repo.name?.charAt(0).toUpperCase() || "R"}
                        </div>

                        <div className="search-result-info">
                          <div className="search-result-title">
                            {repo.name}
                          </div>

                          <div className="search-result-owner">
                            <span>
                              {repo.owner?.username || "Unknown owner"}
                            </span>

                            <span className="search-result-dot">·</span>

                            <span>
                              {repo.visibility ? "Private" : "Public"}
                            </span>
                          </div>

                          {repo.description && (
                            <p className="search-result-description">
                              {repo.description}
                            </p>
                          )}
                        </div>

                        <div className="search-result-visibility">
                          {repo.visibility ? (
                            <LockOutlinedIcon />
                          ) : (
                            <PublicOutlinedIcon />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="search-message">
                    No repositories found.
                  </div>
                )}

                <div className="search-dropdown-footer">
                  Search by repository name or owner username
                </div>
              </div>
            )}
          </div>
        )}

        {/* RIGHT: CREATE REPOSITORY AND PROFILE */}
        <div className="navbar-right">

          <ThemeToggle />

          <div className="navbar-create-repo">
            <Link
              href="/repo/create"
              className="navbar-icon"
              data-bs-toggle="tooltip"
              data-bs-placement="bottom"
              data-bs-title="Create a new repository"
              aria-label="Create repository"
            >
              <AddIcon />
            </Link>
          </div>

          {/* PROFILE DROPDOWN */}
          <div className="navbar-profile dropdown">
            <button
              className="profile-button"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Open profile menu"
            >
              <img
                src={profilePic}
                alt="Profile"
                className="profile-pic"
              />
            </button>

            <ul className="dropdown-menu dropdown-menu-end profile-dropdown">
              <li>
                <div className="profile-header">
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="dropdown-profile-pic"
                  />

                  <div className="profile-header-info">
                    <strong>{currentUserName}</strong>
                    <div className="profile-name">
                      Signed in to Orbit
                    </div>
                  </div>
                </div>
              </li>

              <li>
                <hr className="dropdown-divider" />
              </li>

              <li>
                <Link href="/profile" className="dropdown-item">
                  Profile
                </Link>
              </li>

              <li>
                <Link
                  href="/profile/update"
                  className="dropdown-item"
                >
                  Update Profile
                </Link>
              </li>

              <li>
                <hr className="dropdown-divider" />
              </li>

              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    // Only remove the session keys so the saved theme survives.
                    ["token", "id", "name"].forEach((key) =>
                      localStorage.removeItem(key),
                    );
                    router.push("/auth");
                  }}
                >
                  Sign out
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}
