import './App.css'
import { useState } from "react";
import Header from "./Header.tsx";
import { useNavigate } from "react-router-dom";


function WelcomePage() {
const navigate = useNavigate();
    return (
    <>
      <Header />
      <div className="container">
          <div className="box">
              <h1 className="text-center">Welcome to PlaneBook  we have planes we love planes planes are cool cool cool </h1>
              <button className="button" onClick={() =>navigate('/login')}>Login</button>
              <button className="button" type="reset" onClick={() => navigate('/register')}>Register</button>
          </div>
      </div>
    </>
  )
}

export default WelcomePage
