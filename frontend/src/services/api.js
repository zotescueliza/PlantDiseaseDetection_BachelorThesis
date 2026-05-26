import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api";

export const getToken = () => {
  return localStorage.getItem("token");
};

export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const saveAuthData = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const createAuthHeader = () => {
  const token = getToken();

  return {
    Authorization: `Token ${token}`,
  };
};

export const registerUser = async (userData) => {
  const response = await axios.post(`${API_BASE_URL}/auth/register/`, userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await axios.post(`${API_BASE_URL}/auth/login/`, credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await axios.get(`${API_BASE_URL}/auth/me/`, {
    headers: createAuthHeader(),
  });
  return response.data;
};

export const getUserPlants = async () => {
  const response = await axios.get(`${API_BASE_URL}/user-plants/`, {
    headers: createAuthHeader(),
  });
  return response.data;
};

export const getDiagnoses = async () => {
  const response = await axios.get(`${API_BASE_URL}/diagnoses/`, {
    headers: createAuthHeader(),
  });
  return response.data;
};

export const predictDisease = async (userPlantId, imageFile) => {
  const formData = new FormData();
  formData.append("user_plant", userPlantId);
  formData.append("imagine", imageFile);

  const response = await axios.post(`${API_BASE_URL}/predict/`, formData, {
    headers: {
      ...createAuthHeader(),
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const getSpecies = async () => {
  const response = await axios.get(`${API_BASE_URL}/species/`, {
    headers: createAuthHeader(),
  });
  return response.data;
};

export const createUserPlant = async (plantData) => {
  const response = await axios.post(`${API_BASE_URL}/user-plants/`, plantData, {
    headers: createAuthHeader(),
  });
  return response.data;
};