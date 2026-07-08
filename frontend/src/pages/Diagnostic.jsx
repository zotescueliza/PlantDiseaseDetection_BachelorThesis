import { useEffect, useState } from "react";
import { getSpecies, getUserPlants, predictDisease } from "../services/api";

const SUPPORTED_AI_SPECIES = ["ardei", "cartof", "tomate"];

function Diagnostic() {
  const [plants, setPlants] = useState([]);
  const [speciesList, setSpeciesList] = useState([]);
  const [userPlantId, setUserPlantId] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadPlants = async () => {
    try {
      const data = await getUserPlants();
      setPlants(data);
    } catch (err) {
      setError("Nu s-au putut încărca plantele utilizatorului.");
    }
  };

  const loadSpecies = async () => {
    try {
      const data = await getSpecies();
      setSpeciesList(data);
    } catch (err) {
      setError("Nu s-au putut încărca speciile de plante.");
    }
  };

  const getSpeciesName = (speciesId) => {
    const species = speciesList.find((item) => Number(item.id) === Number(speciesId));
    return species?.nume_specie || "";
  };

  const supportedPlants = plants.filter((plant) =>
    SUPPORTED_AI_SPECIES.includes(getSpeciesName(plant.species).toLowerCase().trim())
  );

  useEffect(() => {
    loadPlants();
    loadSpecies();
  }, []);

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    setImageFile(file);
    setResult(null);
    setError("");

    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!userPlantId || !imageFile) {
      setError("Selectează cultura și încarcă o imagine.");
      return;
    }

    try {
      setLoading(true);

      const data = await predictDisease(userPlantId, imageFile);
      setResult(data);
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "A apărut o eroare la generarea diagnosticului.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <h2 className="mb-4 text-success text-center">
        Diagnostic plantă
      </h2>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3 text-center">
                Date pentru analiză
              </h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Selectează cultura</label>

                  <select
                    className="form-select"
                    value={userPlantId}
                    onChange={(e) => setUserPlantId(e.target.value)}
                  >
                    <option value="">Alege cultura</option>

                    {supportedPlants.map((plant) => (
                      <option key={plant.id} value={plant.id}>
                        {plant.denumire_personalizata} — {getSpeciesName(plant.species)} — ID #{plant.id}
                      </option>
                    ))}
                  </select>

                  <div className="form-text">
                    Diagnosticul AI este disponibil momentan pentru tomate, cartof și ardei.
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Imagine frunză</label>

                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </div>

                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <button className="btn btn-success w-100" disabled={loading}>
                  {loading ? "Se procesează..." : "Generează diagnostic"}
                </button>
              </form>
            </div>
          </div>

          {plants.length === 0 && (
            <div className="alert alert-warning mt-3">
              Nu există culturi salvate pentru acest utilizator. Adaugă mai întâi
              o cultură în pagina „Plantele mele”.
            </div>
          )}

          {plants.length > 0 && speciesList.length > 0 && supportedPlants.length === 0 && (
            <div className="alert alert-warning mt-3">
              Nu există culturi compatibile cu modelul AI curent. Modelul suportă
              momentan doar tomate, cartof și ardei.
            </div>
          )}
        </div>

        <div className="col-lg-7">
          {preview && (
            <div className="card shadow-sm mb-4">
              <div className="card-body text-center">
                <h5 className="card-title">Imagine selectată</h5>

                <img
                  src={preview}
                  alt="Preview"
                  className="img-fluid rounded border"
                  style={{ maxHeight: "300px", objectFit: "contain" }}
                />
              </div>
            </div>
          )}

          {result && (
            <div className="card shadow-sm border-success">
              <div className="card-body">
                <h4 className="card-title text-success text-center mb-4">
                  Fișă de diagnostic fitosanitar
                </h4>

                <div className="p-3 mb-3 bg-light rounded border">
                  <h6 className="text-success mb-3">
                    1. Date cultură analizată
                  </h6>

                  <p>
                    <strong>Cultura:</strong> {result.user_plant}
                  </p>

                  <p>
                    <strong>Specia:</strong> {result.species}
                  </p>

                  <p>
                    <strong>Imagine analizată:</strong> #{result.image_id}
                  </p>
                </div>

                <div className="p-3 mb-3 rounded border border-success">
                  <h6 className="text-success mb-3">
                    2. Diagnostic identificat
                  </h6>

                  <p>
                    <strong>Boala identificată:</strong> {result.disease}
                  </p>

                  <p>
                    <strong>Cod tehnic AI:</strong> {result.disease_code}
                  </p>

                  <p>
                    <strong>Descriere:</strong> {result.disease_description}
                  </p>

                  <p>
                    <strong>Simptome:</strong> {result.disease_symptoms}
                  </p>

                  <p>
                    <strong>Cauză:</strong> {result.disease_cause}
                  </p>

                  <p>
                    <strong>Nivel de risc:</strong> {result.disease_risk}
                  </p>

                  <p>
                    <strong>Grad de încredere al modelului:</strong>{" "}
                    {result.confidence_score}%
                  </p>
                </div>

                <div className="p-3 mb-3 bg-light rounded border">
                  <h6 className="text-success mb-3">
                    3. Tratament recomandat
                  </h6>

                  <p>
                    <strong>Denumire tratament:</strong> {result.recommendation}
                  </p>

                  <p>
                    <strong>Descriere tratament:</strong>{" "}
                    {result.treatment_description}
                  </p>

                  <p>
                    <strong>Substanță activă:</strong>{" "}
                    {result.treatment_substance}
                  </p>

                  <p>
                    <strong>Mod de aplicare:</strong>{" "}
                    {result.treatment_application}
                  </p>

                  <p>
                    <strong>Recomandări:</strong>{" "}
                    {result.treatment_recommendations}
                  </p>

                  <p>
                    <strong>Observații:</strong>{" "}
                    {result.treatment_observations}
                  </p>
                </div>

                <div className="alert alert-info mt-3">
                  Diagnosticul este generat automat pe baza imaginii încărcate,
                  iar tratamentul este preluat din baza de date în funcție de
                  boala identificată pentru cultura selectată.
                </div>

                <div className="small text-muted text-center">
                  ID diagnostic: {result.diagnosis_id}
                </div>
              </div>
            </div>
          )}

          {!preview && !result && (
            <div className="alert alert-info">
              Selectează o cultură și încarcă o imagine pentru a genera diagnosticul.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Diagnostic;
