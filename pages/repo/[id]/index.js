import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  atomDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";

import { useTheme } from "@/context/ThemeContext";

import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import BugReportOutlinedIcon from "@mui/icons-material/BugReportOutlined";

import Navbar from "@/components/Navbar";
import {
  getRepositoryById,
  getRepositoryFile,
  getIssuesByRepository,
} from "@/api";

const toDisplayString = (data) =>
  typeof data === "string" ? data : JSON.stringify(data, null, 2);

export default function RepoDetails() {
  const router = useRouter();
  const { theme } = useTheme();
  const { id } = router.query;

  const [repo, setRepo] = useState(null);
  const [fileContent, setFileContent] = useState("");
  const [currentFileName, setCurrentFileName] = useState("");

  const [loadingRepo, setLoadingRepo] = useState(true);
  const [fileLoading, setFileLoading] = useState(false);

  const [issues, setIssues] = useState([]);
  const [issueLoading, setIssueLoading] = useState(true);
  const [issueFilter, setIssueFilter] = useState("all");
  const [issueError, setIssueError] = useState("");

  const [currentUserId, setCurrentUserId] = useState(null);

  // localStorage only exists in the browser, so read it after mount.
  useEffect(() => {
    setCurrentUserId(localStorage.getItem("id"));
  }, []);

  const isOwner = repo?.owner?._id?.toString() === currentUserId;

  // Fetch repository details and first file
  useEffect(() => {
    if (!router.isReady || !id) return;

    let isMounted = true;

    const fetchRepo = async () => {
      try {
        setLoadingRepo(true);

        const repository = await getRepositoryById(id);

        if (!isMounted) return;

        setRepo(repository);

        const firstFile = repository?.content?.[0];

        if (firstFile) {
          setFileLoading(true);

          const fileData = await getRepositoryFile(firstFile);

          if (!isMounted) return;

          setFileContent(toDisplayString(fileData));

          setCurrentFileName(firstFile.split("/").pop());
        } else {
          setFileContent("");
          setCurrentFileName("");
        }
      } catch (error) {
        console.error("Error fetching repository:", error);

        if (isMounted) {
          setRepo(null);
        }
      } finally {
        if (isMounted) {
          setLoadingRepo(false);
          setFileLoading(false);
        }
      }
    };

    fetchRepo();

    return () => {
      isMounted = false;
    };
  }, [router.isReady, id]);

  // Fetch all issues belonging to this repository
  useEffect(() => {
    if (!router.isReady || !id) return;

    let isMounted = true;

    const fetchIssues = async () => {
      try {
        setIssueLoading(true);
        setIssueError("");

        const data = await getIssuesByRepository(id);

        if (isMounted) {
          setIssues(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Error fetching issues:", error);

        if (isMounted) {
          setIssueError(
            error.response?.data?.message ||
              "Unable to load repository issues.",
          );
        }
      } finally {
        if (isMounted) {
          setIssueLoading(false);
        }
      }
    };

    fetchIssues();

    return () => {
      isMounted = false;
    };
  }, [router.isReady, id]);

  // Load a selected file from CloudFront
  const handleClick = async (filepath) => {
    try {
      setFileLoading(true);

      const fileData = await getRepositoryFile(filepath);

      setFileContent(toDisplayString(fileData));

      setCurrentFileName(filepath.split("/").pop());
    } catch (error) {
      console.error("Error fetching file from CloudFront:", error);
    } finally {
      setFileLoading(false);
    }
  };

  const files = repo?.content || [];

  const openIssues = issues.filter((issue) => issue.status === "open");

  const closedIssues = issues.filter((issue) => issue.status === "closed");

  const filteredIssues =
    issueFilter === "all"
      ? issues
      : issues.filter((issue) => issue.status === issueFilter);

  const ownerName =
    repo?.owner?.username ||
    repo?.owner?.name ||
    repo?.owner?.fullName ||
    "Unknown owner";

  if (loadingRepo) {
    return (
      <div className="repo-page">
        <Navbar showSearchBox={false} />

        <div className="repo-page-loading">
          <span className="repo-main-spinner"></span>
          <p>Loading repository...</p>
        </div>
      </div>
    );
  }

  if (!repo) {
    return (
      <div className="repo-page">
        <Navbar showSearchBox={false} />

        <div className="repo-page-loading">
          <h3>Repository not found</h3>
          <p>Unable to load this repository.</p>

          <button
            type="button"
            className="repo-back-button"
            onClick={() => router.push("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="repo-page">
      <Navbar showSearchBox={false} />

      <main className="repo-main-container">
        {/* REPOSITORY HEADER */}

        <section className="repo-overview">
          <div className="repo-breadcrumb">
            <FolderOutlinedIcon />

            <span className="repo-owner">{ownerName}</span>

            <span className="repo-separator">/</span>

            <h1>{repo.name}</h1>

            <span className="repo-visibility-badge">
              {repo.visibility ? "Private" : "Public"}
            </span>
          </div>

          <div className="repo-overview-bottom">
            <p className="repo-header-description">
              {repo.description ||
                "This repository does not have a description yet."}
            </p>

            <div className="repo-header-actions">
              {isOwner && (
                <button
                  type="button"
                  className="repo-settings-button"
                  onClick={() => router.push(`/repo/${id}/settings`)}
                >
                  <SettingsRoundedIcon />
                  Settings
                </button>
              )}

              <button
                type="button"
                className="repo-create-issue-button"
                onClick={() => router.push(`/repo/${id}/issues/new`)}
              >
                <BugReportOutlinedIcon />
                New issue
              </button>
            </div>
          </div>
        </section>

        {/* ISSUES SECTION */}

        <section className="repo-issues-section">
          <div className="repo-issues-header">
            <div className="repo-issues-heading">
              <div className="repo-issues-heading-icon">#</div>

              <div>
                <h2>Issues</h2>
                <p>Track bugs, improvements and discussions</p>
              </div>
            </div>

            <span className="repo-issues-total">{issues.length} total</span>
          </div>

          {/* Issue statistics */}

          <div className="repo-issue-stats">
            <div className="repo-issue-stat">
              <span className="issue-stat-dot open-dot"></span>
              <strong>{openIssues.length}</strong>
              <span>Open</span>
            </div>

            <div className="repo-issue-stat">
              <span className="issue-stat-dot closed-dot"></span>
              <strong>{closedIssues.length}</strong>
              <span>Closed</span>
            </div>
          </div>

          {/* Issue filters */}

          <div className="repo-issue-filters">
            <button
              type="button"
              className={issueFilter === "all" ? "active" : ""}
              onClick={() => setIssueFilter("all")}
            >
              All
              <span>{issues.length}</span>
            </button>

            <button
              type="button"
              className={issueFilter === "open" ? "active" : ""}
              onClick={() => setIssueFilter("open")}
            >
              Open
              <span>{openIssues.length}</span>
            </button>

            <button
              type="button"
              className={issueFilter === "closed" ? "active" : ""}
              onClick={() => setIssueFilter("closed")}
            >
              Closed
              <span>{closedIssues.length}</span>
            </button>
          </div>

          {/* Issue list */}

          <div className="repo-issues-list">
            {issueLoading ? (
              <div className="repo-issues-message">
                <span className="repo-issue-spinner"></span>
                Loading issues...
              </div>
            ) : issueError ? (
              <div className="repo-issues-message repo-issues-error">
                {issueError}
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="repo-issues-empty">
                <div className="repo-issues-empty-icon">#</div>

                <h3>
                  {issueFilter === "all"
                    ? "No issues yet"
                    : `No ${issueFilter} issues`}
                </h3>

                <p>
                  {issueFilter === "all"
                    ? "Report bugs or suggest improvements to this repository."
                    : `There are currently no ${issueFilter} issues.`}
                </p>

                {issueFilter === "all" && (
                  <button
                    type="button"
                    className="repo-create-issue-button"
                    onClick={() => router.push(`/repo/${id}/issues/new`)}
                  >
                    <BugReportOutlinedIcon />
                    Create first issue
                  </button>
                )}
              </div>
            ) : (
              filteredIssues.map((issue, index) => (
                <article className="repo-issue-item" key={issue._id}>
                  <div
                    className={`repo-issue-status-icon ${
                      issue.status === "closed" ? "is-closed" : "is-open"
                    }`}
                    aria-label={
                      issue.status === "closed" ? "Closed issue" : "Open issue"
                    }
                  >
                    {issue.status === "closed" ? "✓" : "○"}
                  </div>

                  <div className="repo-issue-content">
                    <div className="repo-issue-title-row">
                      <button
                        type="button"
                        className="repo-issue-title-link"
                        onClick={() => router.push(`/issue/${issue._id}`)}
                      >
                        {issue.title}
                      </button>

                      <span
                        className={`repo-issue-status-badge ${
                          issue.status === "closed" ? "closed" : "open"
                        }`}
                      >
                        {issue.status === "closed" ? "Closed" : "Open"}
                      </span>
                    </div>

                    <p>{issue.description || "No description provided."}</p>

                    <div className="repo-issue-meta">
                      <span>#{index + 1}</span>
                      <span>·</span>
                      <span>{repo.name}</span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* SOURCE CODE SECTION */}

        <section className="repo-source-section">
          <div className="repo-source-heading">
            <div>
              <h2>Source code</h2>
              <p>Browse files and explore the repository code</p>
            </div>

            <span className="repo-source-count">{files.length} files</span>
          </div>

          <div className="repo-source-layout">
            {/* FILE SIDEBAR */}

            <aside className="repo-sidebar">
              <div className="repo-sidebar-header">
                <div>
                  <FolderOutlinedIcon />
                  <span>Files</span>
                </div>

                <span className="repo-file-count">{files.length}</span>
              </div>

              <div className="repo-file-list">
                {files.length === 0 ? (
                  <div className="repo-empty-files">
                    <InsertDriveFileOutlinedIcon />
                    <span>No files found</span>
                  </div>
                ) : (
                  files.map((filepath) => {
                    const fileName = filepath.split("/").pop();

                    const isActive =
                      filepath.split("/").pop() === currentFileName;

                    return (
                      <button
                        key={filepath}
                        type="button"
                        onClick={() => handleClick(filepath)}
                        className={`repo-file-item ${isActive ? "active" : ""}`}
                      >
                        <InsertDriveFileOutlinedIcon />
                        <span>{fileName}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* CODE VIEWER */}

            <div className="repo-code-card">
              <div className="repo-code-header">
                <div>
                  <CodeOutlinedIcon />
                  <span>{currentFileName || "Select a file"}</span>
                </div>

                {currentFileName && (
                  <span className="repo-file-label">SOURCE</span>
                )}
              </div>

              <div className="repo-code-container">
                {fileLoading ? (
                  <div className="repo-code-empty">
                    <span className="repo-main-spinner"></span>
                    <p>Loading file...</p>
                  </div>
                ) : currentFileName ? (
                  <SyntaxHighlighter
                    language="javascript"
                    style={theme === "light" ? oneLight : atomDark}
                    showLineNumbers
                    wrapLongLines
                    customStyle={{
                      margin: 0,
                      padding: "22px 0",
                      background: "var(--bg)",
                      fontSize: "13px",
                      lineHeight: "1.7",
                      minHeight: "480px",
                    }}
                    lineNumberStyle={{
                      minWidth: "48px",
                      paddingRight: "16px",
                      color: "var(--text-faint)",
                      textAlign: "right",
                      userSelect: "none",
                    }}
                  >
                    {fileContent}
                  </SyntaxHighlighter>
                ) : (
                  <div className="repo-code-empty">
                    <CodeOutlinedIcon />

                    <h3>Select a file</h3>

                    <p>
                      Choose a file from the sidebar to explore its source code.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <footer className="repo-page-footer">
          <span>Orbit</span>
          <span>·</span>
          <span>Repository workspace</span>
        </footer>
      </main>
    </div>
  );
}
