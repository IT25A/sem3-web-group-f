import './App.css'
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

function Header(){
    const [username, setUsername] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetch("/api/auth/session", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => setUsername(data?.username ?? ""));
    }, []);
    return (
        <div className="header">
            <h1 className="headline"> PlaneBook</h1>
            <div className="header-center">
                {username && <span className="headline-name">Eingeloggt als: {username}</span>}
            </div>
            <div className="buttons-right">
            <button onClick={() => navigate('/UserSetting')}>User Settings</button>
            <button onClick={() => navigate('/Welcome')}>Log out</button>
            </div>
        </div>
    );
}
export default Header;