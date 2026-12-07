import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import Navbar from "@/components/Navbar";
import { getUserProfile } from "@/api";

import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import FolderRoundedIcon from "@mui/icons-material/FolderRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PublicRoundedIcon from "@mui/icons-material/PublicRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import InsertDriveFileRoundedIcon from "@mui/icons-material/InsertDriveFileRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import DeleteForeverRoundedIcon from "@mui/icons-material/DeleteForeverRounded";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      const id = localStorage.getItem("id");
      const token = localStorage.getItem("token");

      if (!id || !token) {
        setError("Please log in to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const data = await getUserProfile(id);

        setUser(data);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError(
          err.response?.data?.message || "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const repositories = user?.repositories || [];

  const publicRepos = repositories.filter(
    (repo) => repo.visibility === false
  );

  const privateRepos = repositories.filter(
    (repo) => repo.visibility === true
  );

  const filteredRepositories = useMemo(() => {
    return repositories.filter((repo) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "public" && repo.visibility === false) ||
        (activeFilter === "private" && repo.visibility === true);

      const query = searchQuery.toLowerCase().trim();

      const matchesSearch =
        repo.name?.toLowerCase().includes(query) ||
        repo.description?.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [repositories, activeFilter, searchQuery]);

  const openRepository = (id) => {
    router.push(`/repo/${id}`);
  };

  if (loading) {
    return (
      <div className="orbit-profile-page">
        <Navbar showSearchBox={false} />
        <div className="orbit-profile-loading">
          <div className="profile-loader"></div>
          <p>Preparing your developer space...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="orbit-profile-page">
        <Navbar showSearchBox={false} />
        <div className="orbit-profile-error">
          <div className="profile-error-icon">!</div>
          <h2>Profile unavailable</h2>
          <p>{error || "We couldn't find this user."}</p>
          <button onClick={() => router.push("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const initial = user.username?.charAt(0).toUpperCase() || "U";

  return (
    <div className="orbit-profile-page">
      <Navbar showSearchBox={false} />

      <main className="orbit-profile-container">
        {/* Profile Hero */}
        <section className="profile-hero">
          <div className="profile-cover">
            <div className="cover-grid"></div>
            <div className="cover-glow cover-glow-one"></div>
            <div className="cover-glow cover-glow-two"></div>

            <div className="cover-content">
              <span className="cover-tag">
                <AutoAwesomeRoundedIcon />
                DEVELOPER PROFILE
              </span>
              <span className="cover-brand">ORBIT</span>
            </div>
          </div>

          <div className="profile-hero-content">
            <div className="profile-identity">
              <div className="profile-avatar-wrap">
                <div className="profile-avatar">
                  {initial}
                </div>
                <span className="avatar-status"></span>
              </div>

              <div className="profile-identity-info">
                <div className="profile-name-row">
                  <h1>{user.username}</h1>
                  <span className="profile-verified">
                    <CodeRoundedIcon />
                    Developer
                  </span>
                </div>

                <p className="profile-handle">@{user.username}</p>

                <div className="profile-email">
                  <EmailRoundedIcon />
                  <span>{user.email}</span>
                </div>
              </div>
            </div>

            <button
              className="profile-new-repo-btn"
              onClick={() => router.push("/repo/create")}
            >
              <AddRoundedIcon />
              New repository
            </button>
          </div>

          <div className="profile-hero-bottom">
            <div className="profile-about">
              <span className="about-indicator"></span>
              Building and managing projects with Orbit.
            </div>

            <div className="profile-member">
              <CodeRoundedIcon />
              Orbit member
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="profile-stat-grid">
          <div className="profile-stat-card stat-total">
            <div className="stat-icon">
              <FolderRoundedIcon />
            </div>
            <div className="stat-details">
              <span>Total repositories</span>
              <h2>{repositories.length}</h2>
              <small>Your project collection</small>
            </div>
            <div className="stat-decoration"></div>
          </div>

          <div className="profile-stat-card stat-public">
            <div className="stat-icon">
              <PublicRoundedIcon />
            </div>
            <div className="stat-details">
              <span>Public repositories</span>
              <h2>{publicRepos.length}</h2>
              <small>Visible to everyone</small>
            </div>
            <div className="stat-decoration"></div>
          </div>

          <div className="profile-stat-card stat-private">
            <div className="stat-icon">
              <LockRoundedIcon />
            </div>
            <div className="stat-details">
              <span>Private repositories</span>
              <h2>{privateRepos.length}</h2>
              <small>Only you can access</small>
            </div>
            <div className="stat-decoration"></div>
          </div>
        </section>

        {/* Repository Section */}
        <section className="profile-repositories-section">
          <div className="repositories-heading">
            <div>
              <div className="section-eyebrow">YOUR WORKSPACE</div>
              <h2>Repositories <span>{repositories.length}</span></h2>
              <p>Explore and manage your projects in one place.</p>
            </div>
          </div>

          <div className="repository-toolbar">
            <div className="repository-tabs">
              <button
                className={activeFilter === "all" ? "active" : ""}
                onClick={() => setActiveFilter("all")}
              >
                <FolderRoundedIcon />
                All
                <span>{repositories.length}</span>
              </button>

              <button
                className={activeFilter === "public" ? "active" : ""}
                onClick={() => setActiveFilter("public")}
              >
                <PublicRoundedIcon />
                Public
                <span>{publicRepos.length}</span>
              </button>

              <button
                className={activeFilter === "private" ? "active" : ""}
                onClick={() => setActiveFilter("private")}
              >
                <LockRoundedIcon />
                Private
                <span>{privateRepos.length}</span>
              </button>
            </div>

            <div className="repository-search">
              <SearchRoundedIcon />
              <input
                type="text"
                placeholder="Find a repository..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredRepositories.length > 0 ? (
            <div className="profile-repository-grid">
              {filteredRepositories.map((repo, index) => (
                <article
                  className="profile-repository-card"
                  key={repo._id}
                  style={{ "--card-index": index }}
                >
                  <div className="repo-card-top">
                    <div className="repo-card-icon">
                      <CodeRoundedIcon />
                    </div>

                    <span
                      className={`repo-visibility-badge ${
                        repo.visibility ? "is-private" : "is-public"
                      }`}
                    >
                      {repo.visibility ? (
                        <>
                          <LockRoundedIcon /> Private
                        </>
                      ) : (
                        <>
                          <PublicRoundedIcon /> Public
                        </>
                      )}
                    </span>
                  </div>

                  <button
                    className="repo-card-name"
                    onClick={() => openRepository(repo._id)}
                  >
                    {repo.name}
                    <ArrowOutwardRoundedIcon />
                  </button>

                  <p className="repo-card-description">
                    {repo.description || "No description added to this repository yet."}
                  </p>

                  <div className="repo-card-footer">
                    <div className="repo-file-count">
                      <InsertDriveFileRoundedIcon />
                      {repo.content?.length || 0} files
                    </div>

                    <button
                      className="repo-open-btn"
                      onClick={() => openRepository(repo._id)}
                    >
                      Open repository
                      <ArrowOutwardRoundedIcon />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="profile-empty-state">
              <div className="empty-state-icon">
                <FolderRoundedIcon />
              </div>

              <h3>
                {repositories.length === 0
                  ? "Your workspace is waiting"
                  : "No repositories found"}
              </h3>

              <p>
                {repositories.length === 0
                  ? "Create your first repository and start building something amazing."
                  : "Try another search term or change the repository filter."}
              </p>

              {repositories.length === 0 && (
                <button
                  onClick={() => router.push("/repo/create")}
                  className="profile-new-repo-btn"
                >
                  <AddRoundedIcon />
                  Create your first repository
                </button>
              )}
            </div>
          )}
        </section>

        <div className="profile-account-actions">
          <button
            type="button"
            className="delete-account-link"
            onClick={() => router.push("/profile/delete")}
          >
            <DeleteForeverRoundedIcon />
            <span>Delete Account</span>
          </button>
        </div>

        <footer className="profile-footer">
          <span>ORBIT</span>
          <span>Built for developers, powered by code.</span>
        </footer>
      </main>
    </div>
  );
};

export default Profile;
