import { useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { getUser } from "./api";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Events from "./pages/Events";
import Admin from "./pages/Admin";

export default function App() {
  const [user, setUser] = useState(getUser);

  function logout() {
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <>
      <nav>
        <Link to="/" className="logo">College Events</Link>
        <NavLink to="/events">Events</NavLink>
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        {user ? <button className="link" onClick={logout}>Log out</button> : <NavLink to="/login">Log in</NavLink>}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/events" element={<Events user={user} />} />
        <Route path="/admin" element={<Admin user={user} />} />
      </Routes>
    </>
  );
}
