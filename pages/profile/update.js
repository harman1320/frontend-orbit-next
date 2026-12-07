import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import Navbar from "@/components/Navbar";
import { getUserProfile, updateUserProfile } from "@/api";

import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import AlternateEmailRoundedIcon from "@mui/icons-material/AlternateEmailRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

const UpdateProfile = () => {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const id = localStorage.getItem("id");
      const token = localStorage.getItem("token");

      try {
        if (!id || !token) {
          toast.error("Please login to continue.");
          router.push("/auth");
          return;
        }

        const data = await getUserProfile(id);

        setUsername(data.username || "");
        setEmail(data.email || "");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const id = localStorage.getItem("id");

    if (!email.trim()) {
      toast.error("Email address is required.");
      return;
    }

    if (!password) {
      toast.error("Please enter your new password.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      await updateUserProfile(id, { email: email.trim(), password });

      toast.success("Your profile has been updated successfully!");

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/profile");
      }, 1000);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar showSearchBox={false} />
        <div className="update-profile-loading">
          <div className="update-profile-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </>
    );
  }

  return (
    <div className="update-profile-page">
      <Navbar showSearchBox={false} />

      <main className="update-profile-container">
        <button
          className="update-back-button"
          onClick={() => router.push("/profile")}
          type="button"
        >
          <ArrowBackRoundedIcon />
          Back to Profile
        </button>

        <section className="update-profile-card">
          <div className="update-profile-header">
            <div className="update-header-icon">
              <AccountCircleRoundedIcon />
            </div>

            <div>
              <p className="update-eyebrow">ACCOUNT SETTINGS</p>
              <h1>Update your profile</h1>
              <p className="update-header-description">
                Manage your account information and keep your credentials secure.
              </p>
            </div>
          </div>

          <div className="update-divider"></div>

          <form onSubmit={handleSubmit}>
            <div className="update-section-heading">
              <h2>Personal information</h2>
              <p>Update the email address associated with your account.</p>
            </div>

            <div className="update-form-group">
              <label htmlFor="username">Username</label>

              <div className="update-input-wrapper update-disabled-input">
                <AccountCircleRoundedIcon />
                <input
                  id="username"
                  type="text"
                  value={username}
                  disabled
                />
                <span className="update-readonly-label">Read only</span>
              </div>

              <small>Your username cannot be changed.</small>
            </div>

            <div className="update-form-group">
              <label htmlFor="email">Email address</label>

              <div className="update-input-wrapper">
                <AlternateEmailRoundedIcon />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="update-divider"></div>

            <div className="update-section-heading">
              <h2>Change password</h2>
              <p>Choose a strong password to protect your Orbit account.</p>
            </div>

            <div className="update-form-group">
              <label htmlFor="password">New password</label>

              <div className="update-input-wrapper">
                <LockRoundedIcon />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />

                <button
                  type="button"
                  className="update-password-toggle"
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

              <small>Use at least 8 characters.</small>
            </div>

            <div className="update-form-group">
              <label htmlFor="confirmPassword">Confirm new password</label>

              <div className="update-input-wrapper">
                <LockRoundedIcon />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                />

                <button
                  type="button"
                  className="update-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <VisibilityOffRoundedIcon />
                  ) : (
                    <VisibilityRoundedIcon />
                  )}
                </button>
              </div>
            </div>

            <div className="update-security-note">
              <ShieldRoundedIcon />
              <p>
                Your password is securely hashed before it is stored. Never
                share your password with anyone.
              </p>
            </div>

            <div className="update-form-actions">
              <button
                type="button"
                className="update-cancel-button"
                onClick={() => router.push("/profile")}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="update-save-button"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="update-button-spinner"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <SaveRoundedIcon />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <p className="update-profile-footer">
          <span>ORBIT</span> · Your code. Your repositories. Your space.
        </p>
      </main>
    </div>
  );
};

export default UpdateProfile;
