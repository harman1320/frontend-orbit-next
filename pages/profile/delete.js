import { useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import Navbar from "@/components/Navbar";
import { deleteUserProfile } from "@/api";

import DeleteForeverRoundedIcon from "@mui/icons-material/DeleteForeverRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

const DeleteProfile = () => {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();

    const id = localStorage.getItem("id");
    const token = localStorage.getItem("token");

    if (!id || !token) {
      toast.error("Please login to continue.");
      router.push("/auth");
      return;
    }

    if (!password) {
      toast.error("Enter your current password.");
      return;
    }

    if (confirmation !== "DELETE") {
      toast.error('Please type "DELETE" exactly to confirm.');
      return;
    }

    const confirmed = window.confirm(
      "Are you absolutely sure? Your Orbit account will be permanently deleted."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const data = await deleteUserProfile(id, password);

      // Clear authentication data only after backend confirms deletion
      localStorage.removeItem("token");
      localStorage.removeItem("id");
      localStorage.removeItem("name");

      toast.success(data?.message || "Your Orbit account has been deleted.");

      router.replace("/auth");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete your account. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="delete-profile-page">
      <Navbar showSearchBox={false} />

      <main className="delete-profile-container">
        <button
          type="button"
          className="delete-back-button"
          onClick={() => router.push("/profile")}
        >
          <ArrowBackRoundedIcon />
          Back to Profile
        </button>

        <section className="delete-profile-card">
          <div className="delete-card-header">
            <div className="delete-icon-wrap">
              <DeleteForeverRoundedIcon />
            </div>

            <div>
              <span className="delete-eyebrow">ACCOUNT MANAGEMENT</span>
              <h1>Delete your account</h1>
              <p>
                We're sorry to see you go. Please review the consequences
                before continuing.
              </p>
            </div>
          </div>

          <div className="delete-warning-panel">
            <div className="delete-warning-icon">
              <WarningAmberRoundedIcon />
            </div>

            <div>
              <h2>This action is permanent</h2>
              <p>
                Deleting your Orbit account cannot be undone. You will lose
                access to your account and will need to create a new account
                if you want to use Orbit again.
              </p>
            </div>
          </div>

          <div className="delete-consequences">
            <h2>Before you proceed</h2>

            <div className="delete-consequence-item">
              <span className="delete-consequence-dot" />
              <p>Your account credentials will be permanently deleted.</p>
            </div>

            <div className="delete-consequence-item">
              <span className="delete-consequence-dot" />
              <p>You will be logged out of Orbit.</p>
            </div>

            <div className="delete-consequence-item">
              <span className="delete-consequence-dot" />
              <p>
                Repository documents and files may require separate cleanup.
                Account deletion does not automatically remove S3 files.
              </p>
            </div>
          </div>

          <div className="delete-divider" />

          <form onSubmit={handleDelete}>
            <div className="delete-form-heading">
              <ShieldRoundedIcon />
              <div>
                <h2>Confirm your identity</h2>
                <p>Enter your current password to continue.</p>
              </div>
            </div>

            <div className="delete-form-group">
              <label htmlFor="delete-password">Current password</label>

              <div className="delete-input-wrapper">
                <LockRoundedIcon />

                <input
                  id="delete-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your current password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="delete-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <VisibilityOffRoundedIcon />
                  ) : (
                    <VisibilityRoundedIcon />
                  )}
                </button>
              </div>
            </div>

            <div className="delete-form-group">
              <label htmlFor="delete-confirmation">
                Type <strong>DELETE</strong> to confirm
              </label>

              <input
                id="delete-confirmation"
                className="delete-confirmation-input"
                type="text"
                placeholder="Type DELETE here"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div className="delete-actions">
              <button
                type="button"
                className="delete-cancel-button"
                onClick={() => router.push("/profile")}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="delete-submit-button"
                disabled={deleting || confirmation !== "DELETE"}
              >
                {deleting ? (
                  <>
                    <span className="delete-spinner" />
                    Deleting account...
                  </>
                ) : (
                  <>
                    <DeleteForeverRoundedIcon />
                    Permanently delete account
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <p className="delete-profile-footer">
          <span>ORBIT</span> · Account security matters.
        </p>
      </main>
    </div>
  );
};

export default DeleteProfile;
