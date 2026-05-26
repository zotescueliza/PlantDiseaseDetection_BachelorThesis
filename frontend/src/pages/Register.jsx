import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, saveAuthData } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    password_confirm: "",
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

    if (
      !formData.username ||
      !formData.email ||
      !formData.password ||
      !formData.password_confirm
    ) {
      setError("Completează toate câmpurile.");
      return;
    }

    if (formData.password !== formData.password_confirm) {
      setError("Parolele nu coincid.");
      return;
    }

    try {
      setLoading(true);
      const data = await registerUser(formData);

      saveAuthData(data.token, data.user);
      navigate("/");
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.username) {
        setError(`Username: ${responseData.username[0]}`);
      } else if (responseData?.email) {
        setError(`Email: ${responseData.email[0]}`);
      } else {
        setError("Contul nu a putut fi creat.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="text-success text-center mb-4">Creare cont</h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-control"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="ex: maria"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="ex: maria@gmail.com"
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
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Confirmare parolă</label>
                  <input
                    type="password"
                    name="password_confirm"
                    className="form-control"
                    value={formData.password_confirm}
                    onChange={handleChange}
                  />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <button className="btn btn-success w-100" disabled={loading}>
                  {loading ? "Se creează contul..." : "Creează cont"}
                </button>
              </form>

              <p className="text-center mt-3">
                Ai deja cont?{" "}
                <Link to="/login" className="text-success fw-bold">
                  Autentifică-te
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;