import { useEffect, useState } from "react";
import { getUserPlants, getSpecies, createUserPlant } from "../services/api";

function MyPlants() {
  const [plants, setPlants] = useState([]);
  const [speciesList, setSpeciesList] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    species: "",
    denumire_personalizata: "",
    tip_inregistrare: "cultura",
    localizare: "",
    suprafata: "",
    data_plantare: "",
    observatii: "",
  });

  const getSpeciesName = (speciesId) => {
    const species = speciesList.find((item) => Number(item.id) === Number(speciesId));
    return species?.nume_specie || species?.name || `Specie #${speciesId}`;
  };

  const loadPlants = async () => {
    setError("");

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

  useEffect(() => {
    loadPlants();
    loadSpecies();
  }, []);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.species || !formData.denumire_personalizata) {
      setError("Selectează specia și completează denumirea culturii.");
      return;
    }

    try {
      await createUserPlant(formData);

      setSuccess("Cultura a fost adăugată cu succes.");

      setFormData({
        species: "",
        denumire_personalizata: "",
        tip_inregistrare: "cultura",
        localizare: "",
        suprafata: "",
        data_plantare: "",
        observatii: "",
      });

      loadPlants();
    } catch (err) {
      setError(
        JSON.stringify(err.response?.data) ||
          "Cultura nu a putut fi adăugată. Verifică datele introduse."
      );
    }
  };

  return (
    <div className="container py-5">
      <h2 className="text-success mb-4">Plantele mele / Culturi</h2>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Adaugă o cultură nouă</h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Specie plantă</label>
                  <select
                    name="species"
                    className="form-select"
                    value={formData.species}
                    onChange={handleChange}
                  >
                    <option value="">Selectează specia</option>
                    {speciesList.map((species) => (
                      <option key={species.id} value={species.id}>
                        {species.nume_specie || species.name || `Specie #${species.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Denumire cultură</label>
                  <input
                    type="text"
                    name="denumire_personalizata"
                    className="form-control"
                    value={formData.denumire_personalizata}
                    onChange={handleChange}
                    placeholder="ex: cultura mea de tomate"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Tip înregistrare</label>
                  <select
                    name="tip_inregistrare"
                    className="form-select"
                    value={formData.tip_inregistrare}
                    onChange={handleChange}
                  >
                    <option value="cultura">Cultură</option>
                    <option value="pom">Pom fructifer</option>
                    <option value="planta">Plantă individuală</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Localizare</label>
                  <input
                    type="text"
                    name="localizare"
                    className="form-control"
                    value={formData.localizare}
                    onChange={handleChange}
                    placeholder="ex: solar, grădină, livadă"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Suprafață</label>
                  <input
                    type="number"
                    name="suprafata"
                    className="form-control"
                    value={formData.suprafata}
                    onChange={handleChange}
                    placeholder="ex: 20"
                  />
                  <div className="form-text">
                    Completează doar valoarea numerică. Unitatea poate fi trecută la observații.
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Data plantării</label>
                  <input
                    type="date"
                    name="data_plantare"
                    className="form-control"
                    value={formData.data_plantare}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Observații</label>
                  <textarea
                    name="observatii"
                    className="form-control"
                    rows="3"
                    value={formData.observatii}
                    onChange={handleChange}
                    placeholder="ex: cultură în solar, suprafață 20 mp"
                  />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <button className="btn btn-success w-100">
                  Salvează cultura
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="text-success">Culturile salvate</h5>
            <button className="btn btn-outline-success btn-sm" onClick={loadPlants}>
              Reîncarcă
            </button>
          </div>

          <div className="row g-3">
            {plants.map((plant) => (
              <div className="col-md-6" key={plant.id}>
                <div className="card shadow-sm h-100 border-success">
                  <div className="card-body">
                    <h5 className="card-title text-success">
                      {plant.denumire_personalizata}
                    </h5>

                    <p><strong>ID cultură:</strong> {plant.id}</p>
                    <p><strong>Specie:</strong> {getSpeciesName(plant.species)}</p>
                    <p><strong>Tip:</strong> {plant.tip_inregistrare}</p>
                    <p><strong>Localizare:</strong> {plant.localizare || "Nespecificată"}</p>
                    <p><strong>Suprafață:</strong> {plant.suprafata || "Nespecificată"}</p>
                    <p><strong>Data plantării:</strong> {plant.data_plantare || "Nespecificată"}</p>
                    <p><strong>Observații:</strong> {plant.observatii || "Fără observații"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {plants.length === 0 && (
            <div className="alert alert-info mt-3">
              Nu există culturi salvate pentru acest utilizator.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyPlants;