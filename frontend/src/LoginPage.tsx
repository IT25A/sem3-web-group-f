import {useState} from "react";
import './App.css'
import Header from "./Header.tsx";
import { useNavigate } from "react-router-dom";

function LoginPage() {
    const [form, setForm] = useState({ username: "", password: "" });
    const [message, setMessage] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) =>
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                setMessage({ type: "error", text: data.error });
            } else {
                setMessage({ type: "success", text: `User "${data.username}" logged in` });
                navigate("/Dashboard");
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
                             <h1 className="box-headline">Login</h1>
                             <p className="text">Sign in to continue</p>
                             <form onSubmit={handleSubmit} className="box">
                             <input
                                 name="username"
                                 placeholder="Username"
                                 value={form.username}
                                 onChange={handleChange}
                                 required
                                 className="input-field"
                             />
                             <input
                                    name="password"
                                    type="password"
                                    placeholder="Password"
                                    value={form.password} onChange={handleChange}
                                    required
                                    className="input-field"
                             />

                             <button className="button" type="submit">Login</button>
                             <button className="button" type="button" onClick={() => navigate("/Register")}>Register</button>
                             </form>
                        </div>
                     </div>
        </>
    )
}
 export default LoginPage;