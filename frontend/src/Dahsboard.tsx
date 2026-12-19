import './App.css';
import Header from "./Header.tsx";
import { useEffect, useState } from "react";
import {useNavigate} from "react-router-dom";

function Dashboard() {
    const [planes, setPlanes] = useState([]);
    const [planeTypes, setPlaneTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const navigate = useNavigate();

    const [openPlaneModal, setOpenPlaneModal] = useState(false);
    const [openTypeModal, setOpenTypeModal] = useState(false);

    // POST /api/planes -> { registration, type }
    const [planeForm, setPlaneForm] = useState({ registration: "", type: "" });
    // POST /api/plane-types -> { icaoName, manufacturer }
    const [typeForm, setTypeForm] = useState({ icaoName: "", manufacturer: "" });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch("/api/planes", { credentials: "include" }).then(async (res) => {
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || "Error loading planes.");
                }
                return res.json();
            }),
            fetch("/api/planeType", { credentials: "include" }).then(async (res) => {
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.error || "Error loading plane types.");
                }
                return res.json();
            }),
        ])
            .then(([planesData, typesData]) => {
                setPlanes(planesData);
                setPlaneTypes(typesData);
            })
            .catch((err) => setMessage({ type: "error", text: err.message }))
            .finally(() => setLoading(false));
    }, []);

    // 1. Neuen Plane Type hinzufügen -> POST /api/plane-types
    const handleAddPlaneType = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const payload = {
            icaoName: typeForm.icaoName.trim().toUpperCase(),
            manufacturer: typeForm.manufacturer.trim(),
        };

        try {
            const res = await fetch("/api/planeType", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setMessage({ type: "error", text: data.error || "Error adding plane type." });
                return;
            }

            setPlaneTypes((prev) => [...prev, data]);
            setTypeForm({ icaoName: "", manufacturer: "" });
            setOpenTypeModal(false);
            setMessage({
                type: "success",
                text: `Plane type "${data.icaoName ?? data.icao} – ${data.manufacturer}" added.`,
            });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        } finally {
            setSaving(false);
        }
    };

    // 2. Neues Flugzeug hinzufügen -> POST /api/planes
    const handleAddPlane = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const payload = {
            registration: planeForm.registration.trim().toUpperCase(),
            type: planeForm.type.trim().toUpperCase(),
        };

        try {
            const res = await fetch("/api/planes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setMessage({ type: "error", text: data.error || "Error adding plane." });
                return;
            }

            setPlanes((prev) => [...prev, data]);
            setPlaneForm({ registration: "", type: "" });
            setOpenPlaneModal(false);
            setMessage({ type: "success", text: `"${data.registration}" added.` });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        } finally {
            setSaving(false);
        }
    };

    // 3. Flugzeug löschen -> DELETE /api/planes/:id
    const handleDeletePlane = async (id, registration) => {
        try {
            const res = await fetch(`/api/planes/${id}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setMessage({ type: "error", text: data.error || "Error deleting plane." });
                return;
            }
            setPlanes((prev) => prev.filter((p) => (p.id ?? p.registration) !== id));
            setMessage({ type: "success", text: `"${registration}" deleted.` });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        }
    };

    const getPlaneType = (plane) => {
        const typeCode = plane.type ?? plane.icaoName ?? plane.icao;
        const found = planeTypes.find((t) => (t.icaoName ?? t.icao) === typeCode);
        if (found) {
            return { icaoName: found.icaoName ?? found.icao, manufacturer: found.manufacturer };
        }
        return { icaoName: typeCode, manufacturer: plane.manufacturer ?? "" };
    };

    return (
        <>
            <Header />

            <div className="container-Dash">

                <div className="box-Dash">
                    <h1>Plane list</h1>

                    <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                        <button
                            className="button"
                            type="button"
                            onClick={() => {
                                setMessage(null);
                                setOpenPlaneModal(true);
                            }}
                        >
                            Add new Plane
                        </button>
                        <button
                            className="button"
                            type="button"
                            onClick={() => {
                                setMessage(null);
                                setOpenTypeModal(true);
                            }}
                        >
                            Add Plane Type
                        </button>
                    </div>

                </div>
            </div>

                    {message && (
                        <p className={message.type === "error" ? "t-error" : "t-success"}>
                            {message.text}
                        </p>
                    )}

                    {loading && <p>Loading planes...</p>}

                    {!loading && planes.length === 0 && (
                        <p>No planes yet.</p>
                    )}
                    <div className="plane-item">
                    {!loading && planes.length > 0 && (
                        <ul style={{ listStyle: "none", padding: 0, width: "100%" }}>
                            {planes.map((plane) => {
                                const pType = getPlaneType(plane);
                                return (
                                    <li
                                        key={plane.id ?? plane.registration}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            padding: "10px",
                                            borderBottom: "1px solid #ccc",
                                        }}
                                    >
                                        <div>
                                            <strong>{plane.registration}</strong>
                                            {pType.icaoName && (
                                                <span style={{ marginLeft: "10px", opacity: 0.85 }} onClick={() => navigate(`/planes/${plane.registration}`)}>
                                                    {pType.icaoName}
                                                    {pType.manufacturer ? ` – ${pType.manufacturer}` : ""}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            className="button"
                                            type="button"
                                            onClick={() => handleDeletePlane(plane.id ?? plane.registration, plane.registration)}
                                        >
                                            Delete
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    </div>


            {/* Pop-up 1: Neues Flugzeug hinzufügen */}
            {openPlaneModal && (
                <div
                    onClick={() => setOpenPlaneModal(false)}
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
                        <h2>Add new Plane</h2>
                        {message && message.type === "error" && (
                            <p className="t-error" style={{ marginBottom: "8px" }}>
                                {message.text}
                            </p>
                        )}
                        <form onSubmit={handleAddPlane} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <input
                                name="registration"
                                maxLength={6}
                                placeholder="Registration (max 6 chars, e.g. D-AIXA)"
                                value={planeForm.registration}
                                onChange={(e) => setPlaneForm((prev) => ({ ...prev, registration: e.target.value }))}
                                required
                                className="input-field"
                            />
                            <select
                                name="type"
                                value={planeForm.type}
                                onChange={(e) => setPlaneForm((prev) => ({ ...prev, type: e.target.value }))}
                                required
                                className="input-field"
                            >
                                <option value="">Choose plane type…</option>
                                {planeTypes.map((t) => {
                                    const code = t.icaoName ?? t.icao;
                                    return (
                                        <option key={t.id ?? code} value={code}>
                                            {code} – {t.manufacturer}
                                        </option>
                                    );
                                })}
                            </select>

                            {planeTypes.length === 0 && (
                                <p style={{ fontSize: "0.85em", opacity: 0.7 }}>
                                    No plane types yet. Add one with "Add Plane Type" first.
                                </p>
                            )}

                            <button className="button" type="submit" disabled={saving || planeTypes.length === 0}>
                                {saving ? "Saving..." : "Save Plane"}
                            </button>
                            <button className="button" type="button" onClick={() => setOpenPlaneModal(false)}>
                                Cancel
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Pop-up 2: Neuen Plane Type (ICAO + Manufacturer) hinzufügen */}
            {openTypeModal && (
                <div
                    onClick={() => setOpenTypeModal(false)}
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
                        <h2>Add Plane Type</h2>
                        {message && message.type === "error" && (
                            <p className="t-error" style={{ marginBottom: "8px" }}>
                                {message.text}
                            </p>
                        )}
                        <form onSubmit={handleAddPlaneType} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <input
                                name="icaoName"
                                type="text"
                                maxLength={4}
                                placeholder="ICAO code (max 4 chars, e.g. A320)"
                                value={typeForm.icaoName}
                                onChange={(e) => setTypeForm((prev) => ({ ...prev, icaoName: e.target.value }))}
                                required
                                className="input-field"
                            />
                            <input
                                name="manufacturer"
                                type="text"
                                placeholder="Manufacturer (e.g. Airbus)"
                                value={typeForm.manufacturer}
                                onChange={(e) => setTypeForm((prev) => ({ ...prev, manufacturer: e.target.value }))}
                                required
                                className="input-field"
                            />

                            <button className="button" type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save Plane Type"}
                            </button>
                            <button className="button" type="button" onClick={() => setOpenTypeModal(false)}>
                                Cancel
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default Dashboard;