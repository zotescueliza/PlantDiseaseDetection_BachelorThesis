import { useEffect, useState } from "react";
import { getDiagnoses } from "../services/api";

function History() {
  const [diagnoses, setDiagnoses] = useState([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const loadDiagnoses = async () => {
    setError("");

    try {
      const data = await getDiagnoses();
      setDiagnoses(data);
      setLoaded(true);
    } catch (err) {
      setError("Nu s-a putut încărca istoricul diagnosticelor.");
    }
  };

  useEffect(() => {
    loadDiagnoses();
  }, []);

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-success">Istoric diagnostice</h2>

        <button className="btn btn-outline-success" onClick={loadDiagnoses}>
          Reîncarcă istoricul
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loaded && diagnoses.length === 0 && (
        <div className="alert alert-info">
          Nu există diagnostice salvate pentru acest utilizator.
        </div>
      )}

      <div className="row g-3">
        {diagnoses.map((diagnosis) => (
          <div className="col-md-6" key={diagnosis.id}>
            <div className="card shadow-sm h-100 border-success">
              <div className="card-body">
                <h5 className="card-title text-success">
                  Diagnostic #{diagnosis.id}
                </h5>

                <p>
                  <strong>Boală identificată:</strong>{" "}
                  {diagnosis.rezultat_model || `Boală ID ${diagnosis.disease}`}
                </p>

                <p>
                  <strong>Scor de încredere:</strong>{" "}
                  {diagnosis.confidence_score}%
                </p>

                <p>
                  <strong>Recomandare tratament:</strong>{" "}
                  {diagnosis.recomandare_generata || "Nu există recomandare."}
                </p>

                <p className="text-muted small mb-0">
                  Data diagnosticării: {diagnosis.data_diagnostic || "Nespecificată"}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default History;