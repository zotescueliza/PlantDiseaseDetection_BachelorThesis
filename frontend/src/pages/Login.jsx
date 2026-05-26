import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser, saveAuthData } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.username || !formData.password) {
      setError("Completează username-ul și parola.");
      return;
    }

    try {
      setLoading(true);
      const data = await loginUser(formData);

      saveAuthData(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Autentificarea a eșuat. Verifică datele introduse."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="text-success text-center mb-4">Autentificare</h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-control"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="ex: testuser"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Parolă</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="parola contului"
                  />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <button className="btn btn-success w-100" disabled={loading}>
                  {loading ? "Se autentifică..." : "Intră în cont"}
                </button>
              </form>

              <p className="text-center mt-3">
                Nu ai cont?{" "}
                <Link to="/register" className="text-success fw-bold">
                  Creează cont
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;