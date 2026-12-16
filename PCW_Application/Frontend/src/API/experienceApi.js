import api from "./axios";

export const getEligibleCompaniesApi = async () => {
  const res = await api.get("/experiences/eligible-companies");
  return res.data;
};

export const getCompanyExperiencesApi = async (companyId, role = "") => {
  const res = await api.get(`/experiences/company/${companyId}`, {
    params: role ? { role } : {}
  });
  return res.data;
};

export const createExperienceApi = async (formData) => {
  const res = await api.post("/experiences", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
};