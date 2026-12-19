import './App.css'
import Header from "./Header.tsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type {MessageState} from "./domain/states.ts";

function Registration() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        repeatPassword: "",
    });
    const [message, setMessage] = useState<MessageState>(null);
    const navigate = useNavigate();

    const handleChange = (field: keyof typeof form, e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, [field]: e.currentTarget.value }));

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setMessage(null);

        // Prüfen, ob beide Passwörter übereinstimmen
        if (form.password !== form.repeatPassword) {
            setMessage({ type: "error", text: "Passwords do not match" });
            return;
        }

        try {
            // repeatPassword nicht mit an das Backend senden
            const { username, email, password } = form;
            const res = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });
            const data = await res.json();
            if (!res.ok) {
                setMessage({ type: "error", text: data.error });
            } else {
                setMessage({ type: "success", text: `User "${data.username}" created (id: ${data.id})` });
                setForm({ username: "", email: "", password: "", repeatPassword: "" });
                navigate("/login", { replace: true });
            }
        } catch {
            setMessage({ type: "error", text: "Could not reach the server" });
        }
    };

    return (
        <>
            <Header />
            <div className="container">
                <div className="box">
                    <h1 className="title">Register</h1>
                    <form onSubmit={handleSubmit} className="box">
                        <input
                            name="username"
                            placeholder="Username"
                            value={form.username}
                            onChange={(e) => handleChange("username", e)}
                            required
                            className="input-field"
                        />
                        <input
                            name="email"
                            type="email"
                            placeholder="Email"
                            value={form.email}
                            onChange={(e) => handleChange("email", e)}
                            required
                            className="input-field"
                        />
                        <input
                            name="password"
                            type="password"
                            placeholder="Password"
                            value={form.password}
                            onChange={(e) => handleChange("password", e)}
                            required
                            className="input-field"
                        />
                        <input
                            name="repeatPassword"
                            type="password"
                            placeholder="Repeat password"
                            value={form.repeatPassword}
                            onChange={(e) => handleChange("repeatPassword", e)}
                            required
                            className="input-field"
                        />
                        <button type="submit">
                            Create user
                        </button>
                    </form>
                    {message && (
                        <p className={`mt-4 text-sm ${message.type === "error" ? "t-error" : "t-success"}`}>
                            {message.text}
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}

export default Registration;