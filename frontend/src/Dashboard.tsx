import './App.css';
import Header from "./Header.tsx";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as React from "react";
import type { Plane, PlaneType } from "./domain/objects.ts";
import type { MessageState } from "./domain/states.ts";

/**
 *  Dashboard ist das Dashboard da, für das Verwalten und Anzeigen von Flugzeugen
 * @constructor
 */
function Dashboard() {
    const [planes, setPlanes] = useState<Plane[]>([]);
    const [planeTypes, setPlaneTypes] = useState<PlaneType[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState<MessageState>(null);
    const navigate = useNavigate();

    const [openPlaneModal, setOpenPlaneModal] = useState(false);
    const [openTypeModal, setOpenTypeModal] = useState(false);
    const [openManageTypesModal, setOpenManageTypesModal] = useState(false);
    const [openManagePlanesModal, setOpenManagePlanesModal] = useState(false);


    const [planeForm, setPlaneForm] = useState({ registration: "", type: "" });
    const [typeForm, setTypeForm] = useState({ icaoName: "", manufacturer: "" });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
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


    const handleAddPlaneType = async (e: React.SubmitEvent) => {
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


    const handleAddPlane = async (e: React.SubmitEvent) => {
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


    const handleDeletePlane = async (registration: string) => {
        setMessage(null);
        try {
            const res = await fetch(`/api/planes/${encodeURIComponent(registration)}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setMessage({ type: "error", text: data.error || "Error deleting plane." });
                return;
            }
            setPlanes((prev) => prev.filter((p) => p.registration !== registration));
            setMessage({ type: "success", text: `"${registration}" deleted.` });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        }
    };


    const handleDeletePlaneType = async (icaoName: string) => {
        setMessage(null);
        try {
            const res = await fetch(`/api/planeType/${encodeURIComponent(icaoName)}`, {
                method: "DELETE",
                credentials: "include",
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setMessage({ type: "error", text: data.error || "Error deleting plane type." });
                return;
            }
            setPlaneTypes((prev) => prev.filter((pt) => pt.icaoName !== icaoName));
            setMessage({ type: "success", text: `Plane type "${icaoName}" deleted.` });
        } catch {
            setMessage({ type: "error", text: "Network error." });
        }
    };

    const getPlaneType = (plane: Plane) => {
        return planeTypes.find((pt) => pt.icaoName == plane.type) || { icaoName: plane.type, manufacturer: "" };
    };

    return (
        <>
            <Header />

            <div className="container-Dash">
                <div className="box-Dash">
                    <h1>Plane List</h1>

                    <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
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
                        <button
                            className="button"
                            type="button"
                            onClick={() => {
                                setMessage(null);
                                setOpenManagePlanesModal(true);
                            }}
                        >
                            Manage Planes
                        </button>
                        <button
                            className="button"
                            type="button"
                            onClick={() => {
                                setMessage(null);
                                setOpenManageTypesModal(true);
                            }}
                        >
                            Manage Plane Types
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

            {!loading && planes.length > 0 && (
                <ul className="plane-list">
                    {planes.map((plane) => {
                        const pType = getPlaneType(plane);
                        return (
                            <li
                                key={plane.registration}
                                className="plane-item"
                                onClick={() => navigate(`/planes/${plane.registration}`)}
                                style={{ cursor: "pointer" }}
                            >
                                <div>
                                    <strong>{plane.registration}</strong>
                                    {pType.icaoName && (
                                        <span className="plane-type">
                                            {pType.icaoName}
                                            {pType.manufacturer ? ` – ${pType.manufacturer}` : ""}
                                        </span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}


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
                                    const code = t.icaoName;
                                    return (
                                        <option key={code} value={code}>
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

            {openManageTypesModal && (
                <div
                    onClick={() => setOpenManageTypesModal(false)}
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
                            minWidth: "320px",
                            maxHeight: "80vh",
                            overflowY: "auto",
                        }}
                    >
                        <h2>Manage Plane Types</h2>
                        {message && (
                            <p
                                className={message.type === "error" ? "t-error" : "t-success"}
                                style={{ marginBottom: "8px" }}
                            >
                                {message.text}
                            </p>
                        )}

                        {planeTypes.length === 0 ? (
                            <p style={{ fontSize: "0.9em", opacity: 0.7 }}>No plane types available.</p>
                        ) : (
                            <ul className="plane-list" style={{ marginBottom: "16px" }}>
                                {planeTypes.map((pt) => (
                                    <li
                                        key= {pt.icaoName}
                                        className="plane-item"
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            gap: "12px",
                                        }}
                                    >
                                        <span>F
                                            <strong>{pt.icaoName}</strong>
                                            {pt.manufacturer ? ` – ${pt.manufacturer}` : ""}
                                        </span>
                                        <button
                                            className="button"
                                            type="button"
                                            onClick={() => handleDeletePlaneType(pt.icaoName)}
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <button
                            className="button"
                            type="button"
                            onClick={() => setOpenManageTypesModal(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {openManagePlanesModal && (
                <div
                    onClick={() => setOpenManagePlanesModal(false)}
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
                            minWidth: "320px",
                            maxHeight: "80vh",
                            overflowY: "auto",
                        }}
                    >
                        <h2>Manage Planes</h2>
                        {message && (
                            <p
                                className={message.type === "error" ? "t-error" : "t-success"}
                                style={{ marginBottom: "8px" }}
                            >
                                {message.text}
                            </p>
                        )}

                        {planes.length === 0 ? (
                            <p style={{ fontSize: "0.9em", opacity: 0.7 }}>No planes available.</p>
                        ) : (
                            <ul className="plane-list" style={{ marginBottom: "16px" }}>
                                {planes.map((plane) => {
                                    const pType = getPlaneType(plane);
                                    return (
                                        <li
                                            key={plane.registration}
                                            className="plane-item"
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                gap: "12px",
                                            }}
                                        >
                                            <span>
                                                <strong>{plane.registration}</strong>
                                                {pType.icaoName && (
                                                    <>
                                                        {" "}
                                                        ({pType.icaoName}
                                                        {pType.manufacturer ? ` – ${pType.manufacturer}` : ""})
                                                    </>
                                                )}
                                            </span>
                                            <button
                                                className="button"
                                                type="button"
                                                onClick={() => handleDeletePlane(plane.registration)}
                                            >
                                                Delete
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <button
                            className="button"
                            type="button"
                            onClick={() => setOpenManagePlanesModal(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

export default Dashboard;