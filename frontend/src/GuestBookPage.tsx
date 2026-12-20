import './App.css';
import Header from "./Header.tsx";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type {MessageState} from "./domain/states.ts";
import type {GuestbookEntry} from "./domain/objects.ts";
import * as React from "react";

/**
 * Ist dafür da, dass man ein Gästebucheintrag für ein Flugzeug erstellen kann
 * @constructor
 */
function PlaneGuestbook() {
    const { registration } = useParams();
    const navigate = useNavigate();
    const planeRegistration = (registration ?? "").trim().toUpperCase();

    const [entries, setEntries] = useState<GuestbookEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<MessageState>(null);

    const [form, setForm] = useState({ content: "", flightNumber: "" });
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);


    useEffect(() => {
        if (!planeRegistration) return;

        fetch("/api/guestbookEntries?planeRegistration="+planeRegistration, {
            credentials: "include",
        })
            .then(async (res) => {
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || "Error loading guestbook entries.");
                }
                return res.json();
            })
            .then((data) => setEntries(data))
            .catch((err) => setMessage({ type: "error", text: err.message }))
            .finally(() => setLoading(false));
    }, [planeRegistration]);


    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const trimmedFlight = form.flightNumber.trim().toUpperCase();
        const payload = {
            content: form.content.trim(),
            planeRegistration,
            ...(trimmedFlight ? { flightNumber: trimmedFlight } : {}),
        };

        try {
            const res = await fetch("/api/guestbookEntries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setMessage({ type: "error", text: data.error || "Failed to create entry." });
                return;
            }

            setEntries((prev) => [data, ...prev]);
            setForm({ content: "", flightNumber: "" });
            setMessage({ type: "success", text: "Entry added to guestbook!" });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        setMessage(null);

        try {
            const res = await fetch(`/api/guestbookEntries/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setMessage({ type: "error", text: data.error || "Failed to delete entry." });
                return;
            }

            setEntries((prev) => prev.filter((entry) => entry.id !== id));
            setMessage({ type: "success", text: "Entry deleted." });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Header />
            <div className="container-Dash">
                <div className="box" style={{ maxWidth: "600px", width: "100%" }}>
                    <button
                        className="button"
                        type="button"
                        onClick={() => navigate(-1)}
                        style={{ alignSelf: "flex-start", marginBottom: "12px" }}
                    >
                        ← Back
                    </button>

                    <h1>Guestbook: {planeRegistration}</h1>

                    {message && (
                        <p className={message.type === "error" ? "t-error" : "t-success"}>
                            {message.text}
                        </p>
                    )}

                    <div className="guestbook-main">
                        <div className="guestbook-mainbox">
                            <form
                                onSubmit={handleSubmit}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "10px",
                                    width: "100%",
                                    marginBottom: "24px",
                                }}
                            >
                                <input
                                    name="flightNumber"
                                    type="text"
                                    maxLength={10}
                                    placeholder="Flight number (optional, max 10 chars, e.g. LH400)"
                                    value={form.flightNumber}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, flightNumber: e.target.value }))
                                    }
                                    className="input-field"
                                />
                                <textarea
                                    name="content"
                                    rows={4}
                                    placeholder={`Write a message for ${planeRegistration}...`}
                                    value={form.content}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, content: e.target.value }))
                                    }
                                    required
                                    className="input-field"
                                    style={{ resize: "vertical" }}
                                />
                                <button className="button" type="submit" disabled={saving}>
                                    {saving ? "Posting..." : "Post Entry"}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="guestbook-list">


                        {loading && <p>Loading entries...</p>}

                        {!loading && entries.length === 0 && (
                            <p style={{ opacity: 0.7, color: "white"}}>
                                No entries yet. Be the first to sign the guestbook!
                            </p>
                        )}

                        {!loading && entries.length > 0 && (
                            <ul className="guestbook-entries">
                                {entries.map((entry) => (
                                    <li key={entry.id} className="guestbook-entry">
                                        <div className="guestbook-entry-header">
                    <span>
                        <strong>{`${entry.username}`}</strong>
                        {entry.flightNumber && ` • Flight ${entry.flightNumber}`}
                    </span>
                                            <div className="guestbook-entry-actions">
                                                {entry.date && (
                                                    <span>
                                {new Date(entry.date).toLocaleDateString()}
                            </span>
                                                )}
                                                <button
                                                    className="button"
                                                    type="button"
                                                    disabled={deletingId === entry.id}
                                                    onClick={() => handleDelete(entry.id)}
                                                >
                                                    {deletingId === entry.id ? "Deleting..." : "Delete"}
                                                </button>
                                            </div>
                                        </div>
                                        <p className="guestbook-entry-content">
                                            {entry.content}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

export default PlaneGuestbook;