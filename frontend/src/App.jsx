import { useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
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
        <b>College Events</b>
        <Link to="/">Home</Link>
        <Link to="/events">Events</Link>
        {user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {user ? <button onClick={logout}>Logout ({user.name})</button> : <Link to="/login">Login</Link>}
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/events" element={<Events user={user} />} />
          <Route path="/admin" element={<Admin user={user} />} />
        </Routes>
      </main>
    </>
  );
}
