import './App.css';
import Header from "./Header.tsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type {MessageState} from "./domain/states.ts";

function UserSettings() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const [message, setMessage] = useState<MessageState>(null);

    // 1. Benutzernamen ändern -> PUT /api/users
    const handleUpdateName = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const trimmedName = username.trim();
        if (!trimmedName) {
            setMessage({ type: "error", text: "Username is required" });
            setSaving(false);
            return;
        }

        try {
            const res = await fetch("/api/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username: trimmedName }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                // Fängt 400, 401, 404, 409 (ConflictError) und 500 ab
                setMessage({ type: "error", text: data.error || "Failed to update user." });
                return;
            }

            setUsername("");
            setMessage({ type: "success", text: `Username updated to "${data.username}".` });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        } finally {
            setSaving(false);
        }
    };

    // 2. Benutzer löschen -> DELETE /api/users
    const handleDeleteUser = async () => {
        setDeleting(true);
        setMessage(null);

        try {
            const res = await fetch("/api/users", {
                method: "DELETE",
                credentials: "include",
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setMessage({ type: "error", text: data.error || "Failed to delete user." });
                setShowConfirmDelete(false);
                return;
            }

            // Session und Cookie sind gelöscht -> zurück zum Login
            navigate("/login");
        } catch {
            setMessage({ type: "error", text: "Network error." });
            setShowConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <Header />

            <div className="container">
                <div className="box" style={{ maxWidth: "450px", width: "100%" }}>
                    <button
                        className="button"
                        type="button"
                        onClick={() => navigate(-1)}
                        style={{ alignSelf: "flex-start", marginBottom: "12px" }}
                    >
                        ← Back
                    </button>

                    <h1>User Settings</h1>

                    {message && (
                        <p className={message.type === "error" ? "t-error" : "t-success"}>
                            {message.text}
                        </p>
                    )}

                    {/* Formular: Username ändern */}
                    <form
                        onSubmit={handleUpdateName}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            width: "100%",
                            marginBottom: "28px",
                        }}
                    >
                        <h2>Change Username</h2>
                        <input
                            name="username"
                            type="text"
                            placeholder="New username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="input-field"
                        />
                        <button className="button" type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save Username"}
                        </button>
                    </form>

                    {/* Bereich: Account löschen */}
                    <div
                        style={{
                            borderTop: "1px solid #ccc",
                            paddingTop: "20px",
                            width: "100%",
                        }}
                    >
                        <h2>Danger Zone</h2>
                        <p style={{ fontSize: "0.9em", opacity: 0.8 }}>
                            Deleting your account is permanent and cannot be undone.
                        </p>
                        <button
                            className="button"
                            type="button"
                            onClick={() => setShowConfirmDelete(true)}
                            disabled={deleting}
                        >
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>

            {/* Bestätigungs-Pop-up vor dem Löschen */}
            {showConfirmDelete && (
                <div
                    onClick={() => setShowConfirmDelete(false)}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 1000,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="box"
                        style={{
                            backgroundColor: "#fff",
                            padding: "24px",
                            borderRadius: "10px",
                            minWidth: "300px",
                        }}
                    >
                        <h2>Confirm Delete</h2>
                        <p>Are you sure you want to permanently delete your account?</p>
                        <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                            <button
                                className="button"
                                type="button"
                                onClick={handleDeleteUser}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                            <button
                                className="button"
                                type="button"
                                onClick={() => setShowConfirmDelete(false)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default UserSettings;