import './App.css'
import { useState } from "react";
import Header from "./Header.tsx";

function Login({ onLogin }) {
    const [form, setForm] = useState({ username: "", password: "" });
    const [message, setMessage] = useState(null);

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
                onLogin(data);
            }
        } catch {
            setMessage({ type: "error", text: "Could not reach the server" });
        }
    };

function WelcomePage() {

    const [username, createUser] = useState("");
    return (
    <>
      <Header />
      <div className="container">
          <div className="box">
              <h1 className="box-headline">Login</h1>
              <p className="text">Sign in to continue</p>
              <input
                  placeholder="Username"
                  value ={username}
                  onChange={(e) => createUser(e.target.value)}
              />
              <input
                  placeholder="E-mail"
                  value ={email}
                  onChange={(e) => createUser(e.target.value)}
              />
              <input
                  placeholder="password"
                  value ={password}
                  onChange={(e) => createUser(e.target.value)}
              />
              <button className="button" type="submit">Login</button>
              <button className="button" type="reset">Register</button>
          </div>
      </div>
    </>
  )
}

export default WelcomePage}
