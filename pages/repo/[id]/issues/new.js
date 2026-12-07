import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import Navbar from "@/components/Navbar";
import { getRepositoryById, createIssue } from "@/api";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BugReportOutlinedIcon from "@mui/icons-material/BugReportOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

export default function CreateIssue() {
  const router = useRouter();
  const { id } = router.query;

  const [repo, setRepo] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!router.isReady || !id) return;

    const fetchRepository = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/auth");
        return;
      }

      try {
        const data = await getRepositoryById(id);

        setRepo(data);
      } catch (error) {
        console.error("Repository fetch error:", error);

        toast.error(
          error.response?.data?.message || "Unable to load repository.",
        );

        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchRepository();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, id]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error("Please provide both title and description.");
      return;
    }

    if (title.trim().length < 5) {
      toast.error("Issue title must contain at least 5 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await createIssue(id, {
        title: title.trim(),
        description: description.trim(),
      });

      toast.success("Issue created successfully!");

      router.push(`/repo/${id}`);
    } catch (error) {
      console.error("Issue creation error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to create issue. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="create-issue-page">
        <Navbar showSearchBox={false} />

        <div className="issue-loading">
          <span className="issue-loader"></span>
          <p>Loading repository...</p>
        </div>
      </div>
    );
  }

  if (!repo) return null;

  return (
    <div className="create-issue-page">
      <Navbar showSearchBox={false} />

      <main className="create-issue-container">
        {/* BREADCRUMB */}
        <div className="issue-breadcrumb">
          <Link href={`/repo/${id}`} className="issue-back-link">
            <ArrowBackIcon />
            Back to repository
          </Link>

          <span className="breadcrumb-divider">/</span>

          <span className="breadcrumb-current">New issue</span>
        </div>

        {/* PAGE HEADING */}
        <div className="issue-page-heading">
          <div className="issue-heading-icon">
            <BugReportOutlinedIcon />
          </div>

          <div>
            <h1>Open a new issue</h1>
            <p>
              Report a problem, suggest an improvement, or start a discussion.
            </p>
          </div>
        </div>

        {/* REPOSITORY INFORMATION */}
        <div className="issue-repository-info">
          <FolderOutlinedIcon />

          <span className="issue-repo-owner">
            {repo.owner?.username || "Repository"}
          </span>

          <span className="issue-repo-separator">/</span>

          <strong>{repo.name}</strong>

          <span className="issue-repo-label">
            {repo.visibility ? "Private" : "Public"}
          </span>
        </div>

        {/* FORM */}
        <form className="issue-form-card" onSubmit={handleSubmit}>
          <div className="issue-form-header">
            <div>
              <h2>Issue details</h2>
              <p>Provide enough information to help understand the issue.</p>
            </div>

            <span className="issue-open-status">
              <span></span>
              Open
            </span>
          </div>

          <div className="issue-form-body">
            {/* TITLE */}
            <div className="issue-form-group">
              <label htmlFor="issue-title">
                Issue title <span>*</span>
              </label>

              <input
                id="issue-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Login button is not working"
                maxLength={120}
                required
              />

              <div className="issue-input-footer">
                <span>Write a clear and descriptive title.</span>

                <span>{title.length}/120</span>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="issue-form-group">
              <label htmlFor="issue-description">
                Description <span>*</span>
              </label>

              <div className="issue-editor">
                <div className="issue-editor-toolbar">
                  <div className="issue-editor-tab">
                    <BugReportOutlinedIcon />
                    Write
                  </div>

                  <span>Markdown supported</span>
                </div>

                <textarea
                  id="issue-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={`Describe the issue in detail...

What happened?

What did you expect to happen?

Steps to reproduce:
1.
2.
3.

Additional information:`}
                  rows={11}
                  maxLength={10000}
                  required
                />

                <div className="issue-editor-footer">
                  <span>
                    <InfoOutlinedIcon />
                    Be clear and provide relevant details.
                  </span>

                  <span>{description.length}/10000</span>
                </div>
              </div>
            </div>

            {/* INFO */}
            <div className="issue-info-box">
              <InfoOutlinedIcon />

              <p>
                Your issue will be created with <strong>Open</strong> status.
                You can update its status later.
              </p>
            </div>
          </div>

          {/* FORM FOOTER */}
          <div className="issue-form-footer">
            <button
              type="button"
              className="issue-cancel-button"
              onClick={() => router.push(`/repo/${id}`)}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="issue-submit-button"
              disabled={submitting || !title.trim() || !description.trim()}
            >
              {submitting ? (
                <>
                  <span className="button-loader"></span>
                  Creating...
                </>
              ) : (
                <>
                  <SendRoundedIcon />
                  Create issue
                </>
              )}
            </button>
          </div>
        </form>

        <div className="issue-page-footer">
          <BugReportOutlinedIcon />
          <span>Orbit Issue Tracker</span>
        </div>
      </main>
    </div>
  );
}
