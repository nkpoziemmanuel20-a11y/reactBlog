import { Link, useNavigate } from "react-router-dom";

function Navbar({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <h2>
        <Link to="/" className="navbar-logo">TechBlog</Link>
      </h2>
      <div className="navbar-links">
        <Link to="/" className="navbar-link">Home</Link>
        {user ? (
          <>
            <Link to="/admin" className="admin-link">Admin Dashboard</Link>
            <span className="navbar-user">{user.name || user.email}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar-link">Login</Link>
            <Link to="/signup" className="navbar-link">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;