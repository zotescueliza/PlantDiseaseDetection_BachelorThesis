import { Link, useNavigate } from "react-router-dom";
import { getToken, getUser, logout } from "../services/api";

function Navbar() {
  const navigate = useNavigate();
  const token = getToken();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          PlantCare AI
        </Link>

        <div className="collapse navbar-collapse show">
          {token ? (
            <>
              <ul className="navbar-nav ms-auto">
                <li className="nav-item">
                  <Link className="nav-link" to="/">
                    Dashboard
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/diagnostic">
                    Diagnostic plantă
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/history">
                    Istoric diagnostice
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/plants">
                    Plantele mele
                  </Link>
                </li>
              </ul>

              <span className="navbar-text text-white ms-3">
                {user?.username}
              </span>

              <button
                className="btn btn-outline-light btn-sm ms-3"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <Link className="nav-link" to="/login">
                  Login
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link" to="/register">
                  Register
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;