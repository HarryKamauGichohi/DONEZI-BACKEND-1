// src/components/TaskerSignupPage.jsx
// TASKER SIDE PAGE: "Tasker Signup"
// This page lets a new tasker:
// - enter basic details
// - upload National ID photo and selfie
// The flow:
// 1) Call POST /auth/tasker/signup
// 2) Save the JWT token
// 3) Immediately call PATCH /taskers/me/media with the selected files

import React, { useState } from "react";

export function TaskerSignupPage({ apiBaseUrl, saveTaskerToken }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [valueSummary, setValueSummary] = useState("");

  const [idPhotoFile, setIdPhotoFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);

  const [statusMessage, setStatusMessage] = useState("");
  const [taskerInfo, setTaskerInfo] = useState(null);

  // Helper to upload media files after signup using PATCH /taskers/me/media.
  const uploadMediaForTasker = async (token) => {
    if (!idPhotoFile && !selfieFile) {
      // Nothing to upload; just return.
      return;
    }

    const form = new FormData();

    if (idPhotoFile) {
      form.append("idPhoto", idPhotoFile);
    }
    if (selfieFile) {
      form.append("selfie", selfieFile);
    }

    // NOTE: profilePhoto is optional here. In a real app you might allow a third upload.

    const response = await fetch(`${apiBaseUrl}/taskers/me/media`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(
        body?.message || "Failed to upload ID/selfie. Please try again."
      );
    }

    const data = await response.json();
    setTaskerInfo(data.tasker);
  };

  // Handle signup form submission: hit POST /auth/tasker/signup then upload media.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("Signing you up...");
    setTaskerInfo(null);

    try {
      const response = await fetch(`${apiBaseUrl}/auth/tasker/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          phoneNumber,
          password,
          confirmPassword,
          valueSummary,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage(data?.message || "Signup failed.");
        return;
      }

      const token = data.token;
      if (token) {
        saveTaskerToken(token);
      }

      setTaskerInfo(data.tasker);
      setStatusMessage(
        "Signup successful. Uploading ID and selfie (if provided)..."
      );

      // Try uploading ID + selfie; if it fails we show a separate message.
      try {
        await uploadMediaForTasker(token);
        setStatusMessage(
          "Signup complete. Your account is pending admin review."
        );
      } catch (uploadError) {
        console.error("Error uploading media:", uploadError);
        setStatusMessage(
          "Signup complete, but media upload failed. You can retry from your dashboard."
        );
      }
    } catch (error) {
      console.error("Unexpected signup error:", error);
      setStatusMessage("Unexpected error during signup.");
    }
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <h2>Tasker Signup</h2>
      <p style={{ color: "#4b5563", marginBottom: 16 }}>
        This form talks directly to the real backend{" "}
        <code>/auth/tasker/signup</code> and <code>/taskers/me/media</code>{" "}
        endpoints.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          <div>Full name</div>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Email</div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Phone number</div>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Password</div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Confirm password</div>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Short value summary (why choose you?)</div>
          <textarea
            value={valueSummary}
            onChange={(e) => setValueSummary(e.target.value)}
            rows={3}
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>National ID photo (image file)</div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setIdPhotoFile(e.target.files?.[0] || null)}
          />
        </label>

        <label>
          <div>Selfie photo (image file)</div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setSelfieFile(e.target.files?.[0] || null)}
          />
        </label>

        <button
          type="submit"
          style={{
            marginTop: 8,
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Sign Up as Tasker
        </button>
      </form>

      {statusMessage && (
        <p style={{ marginTop: 12, color: "#111827" }}>{statusMessage}</p>
      )}

      {taskerInfo && (
        <p style={{ marginTop: 4, color: "#4b5563" }}>
          Current status: <strong>{taskerInfo.status}</strong>. Approved:{" "}
          <strong>{String(taskerInfo.isApproved)}</strong>.
        </p>
      )}
    </div>
  );
}


