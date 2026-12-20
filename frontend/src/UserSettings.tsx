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

            <div className="settings-container">
                <div className="settings-box">
                    <button
                        className="button settings-back-btn"
                        type="button"
                        onClick={() => navigate(-1)}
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
                    <form onSubmit={handleUpdateName} className="settings-form">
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
                    <div className="danger-zone">
                        <h2>Danger Zone</h2>
                        <p>
                            Deleting your account is permanent and cannot be undone.
                        </p>
                        <button
                            className="button button-danger"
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
                    className="modal-overlay"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="modal-box"
                    >
                        <h2>Confirm Delete</h2>
                        <p>Are you sure you want to permanently delete your account?</p>
                        <div className="modal-actions">
                            <button
                                className="button"
                                type="button"
                                onClick={() => setShowConfirmDelete(false)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>
                            <button
                                className="button button-danger"
                                type="button"
                                onClick={handleDeleteUser}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default UserSettings;