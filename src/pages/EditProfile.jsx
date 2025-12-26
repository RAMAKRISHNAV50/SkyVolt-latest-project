import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import "../EditProfile.css"

const EditProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [reNewPassword, setReNewPassword] = useState("");
  const [error, setError] = useState("");

  const handleSave = () => {
    setError("");

    if (!email || !currentPassword || !newPassword || !reNewPassword) {
      setError("All fields are required");
      return;
    }

    if (newPassword !== reNewPassword) {
      setError("New password and Re-enter password do not match");
      return;
    }

    // 🔒 Demo purpose only (no backend)
    alert("Your password is changed successfully ✅");
    navigate("/client-dashboard"); // redirect to dashboard
  };

  return (
    <div style={{ padding: 30, maxWidth: 400 }}>
      <h2>Edit Profile</h2>

      {/* Email */}
      <label>Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ padding: 10, width: "100%", marginBottom: 15 }}
      />

      {/* Current Password */}
      <label>Current Password</label>
      <input
        type="password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        style={{ padding: 10, width: "100%", marginBottom: 15 }}
      />

      {/* New Password */}
      <label>New Password</label>
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        style={{ padding: 10, width: "100%", marginBottom: 15 }}
      />

      {/* Re-enter New Password */}
      <label>Re-enter New Password</label>
      <input
        type="password"
        value={reNewPassword}
        onChange={(e) => setReNewPassword(e.target.value)}
        style={{ padding: 10, width: "100%", marginBottom: 15 }}
      />

      {/* Error Message */}
      {error && (
        <p style={{ color: "red", marginBottom: 15 }}>
          {error}
        </p>
      )}

      {/* Buttons */}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={handleSave} style={{ padding: "10px 20px" }}>
          Save
        </button>

        <button
          onClick={() => navigate("/client-dashboard")}
          style={{ padding: "10px 20px" }}
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default EditProfile;
