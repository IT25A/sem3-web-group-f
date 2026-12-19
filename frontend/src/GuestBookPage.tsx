import './App.css';
import Header from "./Header.tsx";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type {MessageState} from "./domain/states.ts";
import type {GuestbookEntry} from "./domain/objects.ts";

function PlaneGuestbook() {
    // Liest z. B. "D-AIXA" aus der Route "/planes/:registration"
    const { registration } = useParams();
    const navigate = useNavigate();
    const planeRegistration = (registration ?? "").trim().toUpperCase();

    const [entries, setEntries] = useState<GuestbookEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<MessageState>(null);

    const [form, setForm] = useState({ content: "", flightNumber: "" });
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    // 1. Gästebucheinträge für dieses Flugzeug laden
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

    // 2. Neuen Eintrag absenden -> POST /api/guestbookEntries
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

    // 3. Einzelnen Eintrag löschen -> DELETE /api/guestbookEntries/:id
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
            <div className="container">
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

                    {/* Formular für neuen Eintrag */}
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

                    {/* Liste der bisherigen Einträge */}
                    <h2>Entries</h2>

                    {loading && <p>Loading entries...</p>}

                    {!loading && entries.length === 0 && (
                        <p style={{ opacity: 0.7 }}>
                            No entries yet. Be the first to sign the guestbook!
                        </p>
                    )}

                    {!loading && entries.length > 0 && (
                        <ul style={{ listStyle: "none", padding: 0, width: "100%" }}>
                            {entries.map((entry) => (
                                <li
                                    key={entry.id}
                                    style={{
                                        padding: "12px",
                                        borderBottom: "1px solid #ccc",
                                        textAlign: "left",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            marginBottom: "6px",
                                            fontSize: "0.85em",
                                            opacity: 0.75,
                                        }}
                                    >
                                        <span>
                                            <strong>{`User #${entry.userId}`}</strong>
                                            {entry.flightNumber && ` • Flight ${entry.flightNumber}`}
                                        </span>
                                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                            {entry.date && (
                                                <span>
                                                    {new Date(entry.date).toLocaleString()}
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
                                    <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                                        {entry.content}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </>
    );
}

export default PlaneGuestbook;