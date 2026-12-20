import './App.css';
import Header from "./Header.tsx";
import { useNavigate } from "react-router-dom";

/**
 * Ist die Begrüßung für die Besucher der Website
 * @constructor
 */
function WelcomePage() {
    const navigate = useNavigate();

    return (
        <>
            <Header />
            <div className="welcome-container">
                <div className="welcome-box">
                    <h1 className="welcome-title">
                        Welcome to PlaneBook – we have planes, we love planes, planes are cool cool cool
                    </h1>
                    <div className="welcome-actions">
                        <button
                            className="button"
                            type="button"
                            onClick={() => navigate('/login')}
                        >
                            Login
                        </button>
                        <button
                            className="button"
                            type="button"
                            onClick={() => navigate('/register')}
                        >
                            Register
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

export default WelcomePage;
