import React, { useEffect, useState } from "react";
import { getUserInfo, updateUserProfile, changePassword } from "../services/profileService";

const s = {
  page: { minHeight: "100vh", background: "#f5f7fa", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: "2rem 1rem",marginTop:"30px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", width: "100%", maxWidth: "800px" },
  card: { background: "#fff", border: "0.5px solid #e0e0e0", borderRadius: "14px", overflow: "hidden" },
  blueHeader: { background: "#0f2044", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "12px" },
  greenHeader: { background: "#0a3d2e", padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: "12px" },
  avatar: { width: "42px", height: "42px", borderRadius: "50%", background: "#1a5cad", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "500", color: "#b5d4f4" },
  avatarGreen: { width: "42px", height: "42px", borderRadius: "50%", background: "#0f6e56", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", fontWeight: "500", color: "#9FE1CB" },
  headerTitle: { fontSize: "15px", fontWeight: "500", color: "#c8ddf6", margin: 0 },
  headerSub: { fontSize: "12px", color: "#5a85c0", margin: "1px 0 0 0" },
  headerTitleGreen: { fontSize: "15px", fontWeight: "500", color: "#9FE1CB", margin: 0 },
  headerSubGreen: { fontSize: "12px", color: "#1D9E75", margin: "1px 0 0 0" },
  body: { padding: "1.25rem 1.5rem" },
  field: { marginBottom: "1rem" },
  label: { display: "block", fontSize: "11px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.06em", color: "#185FA5", marginBottom: "5px" },
  labelGreen: { display: "block", fontSize: "11px", fontWeight: "500", textTransform: "uppercase", letterSpacing: "0.06em", color: "#0f6e56", marginBottom: "5px" },
  input: { width: "100%", padding: "9px 12px", fontSize: "13px", background: "#fff", border: "0.5px solid #ccc", borderRadius: "8px", color: "#111", outline: "none" },
  inputDisabled: { background: "#f5f5f5", color: "#aaa", cursor: "not-allowed" },
  btnBlue: { width: "100%", padding: "10px", background: "#185FA5", color: "#e6f1fb", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: "500", cursor: "pointer", marginTop: "4px" },
  btnTeal: { width: "100%", padding: "10px", background: "#0f6e56", color: "#e1f5ee", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: "500", cursor: "pointer", marginTop: "4px" },
};

function ProfilePage() {
  const [profile, setProfile] = useState({ name: "", email: "", phoneNumber: "" });
  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  useEffect(() => {
    getUserInfo().then((res) => setProfile(res.data)).catch(console.log);
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await updateUserProfile({ name: profile.name, phoneNumber: profile.phoneNumber });
      setProfile(res.data);
      alert("Profile Updated Successfully");
    } catch (err) { console.log(err); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwordData);
      alert("Password Changed Successfully");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) { console.log(err); }
  };

  const initials = profile.name
    ? profile.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "JD";

  return (
    <div style={s.page}>
      <div style={s.grid}>

        {/* Profile Card */}
        <div style={s.card}>
          <div style={s.blueHeader}>
            <div style={s.avatar}>{initials}</div>
            <div>
              <p style={s.headerTitle}>{profile.name || "Your Name"}</p>
              <p style={s.headerSub}>Profile information</p>
            </div>
          </div>
          <div style={s.body}>
            <form onSubmit={handleUpdateProfile}>
              <div style={s.field}>
                <label style={s.label}>Full name</label>
                <input style={s.input} type="text" value={profile.name} placeholder="Enter your name"
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div style={s.field}>
                <label style={s.label}>Email address <span style={{ fontSize: "10px", color: "#aaa", fontWeight: 400, textTransform: "none" }}>🔒 read only</span></label>
                <input style={{ ...s.input, ...s.inputDisabled }} type="email" value={profile.email} disabled />
              </div>
              <div style={s.field}>
                <label style={s.label}>Phone number</label>
                <input style={s.input} type="text" value={profile.phoneNumber} placeholder="Enter phone number"
                  onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })} />
              </div>
              <button type="submit" style={s.btnBlue}>Update Profile</button>
            </form>
          </div>
        </div>

        {/* Password Card */}
        <div style={s.card}>
          <div style={s.greenHeader}>
            <div style={s.avatarGreen}>P</div>
            <div>
              <p style={s.headerTitleGreen}>Security</p>
              <p style={s.headerSubGreen}>Change your password</p>
            </div>
          </div>
          <div style={s.body}>
            <form onSubmit={handleChangePassword}>
              <div style={s.field}>
                <label style={s.labelGreen}>Current password</label>
                <input style={s.input} type="password" value={passwordData.currentPassword} placeholder="Enter current password"
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} />
              </div>
              <div style={s.field}>
                <label style={s.labelGreen}>New password</label>
                <input style={s.input} type="password" value={passwordData.newPassword} placeholder="Enter new password"
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} />
              </div>
              <div style={s.field}>
                <label style={s.labelGreen}>Confirm new password</label>
                <input style={s.input} type="password" value={passwordData.confirmPassword} placeholder="Re-enter new password"
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} />
              </div>
              <button type="submit" style={s.btnTeal}>Change Password</button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ProfilePage;