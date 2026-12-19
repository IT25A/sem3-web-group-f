import './App.css'
import { useState } from "react";
import Header from "./Header.tsx";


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

export default WelcomePage
