import { Link } from "react-router-dom";
import { getUser } from "../services/api";

function Dashboard() {
  const user = getUser();

  return (
    <div className="container py-5">
      <div className="p-5 mb-4 bg-light rounded-3 border text-center">
        <h1 className="display-6 fw-bold text-success">
          PlantCare AI
        </h1>

        <p className="fs-5 mt-3">
          Aplicație web inteligentă pentru diagnosticarea bolilor plantelor și
          recomandarea tratamentelor fitosanitare.
        </p>

        {user && (
          <p className="text-muted">
            Utilizator autentificat: <strong>{user.username}</strong>
          </p>
        )}

        <div className="d-flex justify-content-center gap-3 mt-4">
          <Link to="/plants" className="btn btn-outline-success btn-lg">
            Adaugă cultură
          </Link>

          <Link to="/diagnostic" className="btn btn-success btn-lg">
            Generează diagnostic
          </Link>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card h-100 shadow-sm border-success">
            <div className="card-body text-center">
              <h5 className="card-title text-success">1. Autentificare</h5>
              <p className="card-text">
                Utilizatorul își creează cont și accesează funcționalitățile
                aplicației pe baza unui token de autentificare.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm border-success">
            <div className="card-body text-center">
              <h5 className="card-title text-success">2. Adăugare cultură</h5>
              <p className="card-text">
                Utilizatorul introduce specia, localizarea, suprafața și alte
                observații despre cultura monitorizată.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm border-success">
            <div className="card-body text-center">
              <h5 className="card-title text-success">3. Analiză AI</h5>
              <p className="card-text">
                Imaginea frunzei este transmisă către serviciul AI, unde modelul
                identifică boala plantei.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm border-success">
            <div className="card-body text-center">
              <h5 className="card-title text-success">4. Tratament</h5>
              <p className="card-text">
                Backendul caută tratamentul asociat bolii și îl afișează ca
                recomandare fitosanitară.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="alert alert-info">
        Sistemul integrează frontend React, backend Django REST Framework,
        microserviciu AI FastAPI și bază de date SQLite pentru stocarea
        utilizatorilor, culturilor, imaginilor, diagnosticelor și tratamentelor.
      </div>
    </div>
  );
}

export default Dashboard;