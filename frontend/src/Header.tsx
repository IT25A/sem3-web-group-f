import './App.css'
import { useNavigate } from "react-router-dom";
function Header(){
    const navigate = useNavigate();
    return (
        <div className="header">
            <h1 className="headline"> PlaneBook</h1>
            <button onClick={() => navigate('/SocialMenu')}>Social</button>
        </div>
    );
}
export default Header;