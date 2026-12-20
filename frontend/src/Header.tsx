import './App.css';
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

/**
 * ist dafür da den Header auf den Seiten darzustellen
 * @constructor
 */
function Header() {
    const [username, setUsername] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetch("/api/auth/session", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => setUsername(data?.username ?? ""))
            .catch(() => setUsername(""));
    }, []);

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include",
            });
        } finally {
            setUsername("");
            navigate('/Welcome');
        }
    };

    return (
        <header className="header">
            <h1 className="headline" onClick={() => navigate('/dashboard')}>
                PlaneBook
            </h1>

            <div className="header-center">
                {username && (
                    <span className="headline-name">
                        Logged in as: {username}
                    </span>
                )}
            </div>

            <div className="buttons-right">
                <button
                    className="button"
                    type="button"
                    onClick={() => navigate('/UserSetting')}
                >
                    User Settings
                </button>
                <button
                    className="button"
                    type="button"
                    onClick={handleLogout}
                >
                    Log out
                </button>
            </div>
        </header>
    );
}

export default Header;