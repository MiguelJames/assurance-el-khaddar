export const isAdminOrManager = () => {
  const role = localStorage.getItem("userRole");

  return (
    role === "ADMIN" ||
    role === "Gérant"
  );
};

export const canViewAllAttendance = () => {
  const role = localStorage.getItem("userRole");

  return (
    role === "ADMIN" ||
    role === "Gérant" ||
    role === "Responsable Production" ||
    role === "Responsable Sinistre"
  );
};

export const canEditOtherReports = () => {
  const role = localStorage.getItem("userRole");

  return (
    role === "ADMIN" ||
    role === "Gérant"
  );
};