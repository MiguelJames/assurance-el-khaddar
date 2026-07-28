"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import AppLayout from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";

type Employee = {
  id: string;
  auth_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  date_joined: string;
};


export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] =
    useState<Employee[]>([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  const [search, setSearch] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Production");
  const [userRole, setUserRole] =
  useState("");
  const [dateJoined, setDateJoined] = useState("");

  const [showEditModal, setShowEditModal] =
    useState(false);

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [editFirstName, setEditFirstName] =
    useState("");

  const [editLastName, setEditLastName] =
    useState("");

  const [editEmail, setEditEmail] =
    useState("");

  const [editPhone, setEditPhone] =
    useState("");

  const [editRole, setEditRole] =
    useState("");

  const [editDateJoined, setEditDateJoined] =
    useState("");

    

  useEffect(() => {
   loadEmployees();
  }, []);

  useEffect(() => {
    const filtered = employees.filter(
      (employee) =>
        `${employee.first_name} ${employee.last_name}`
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        employee.email
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        employee.role
          .toLowerCase()
          .includes(search.toLowerCase())
    );

    setFilteredEmployees(filtered);
  }, [search, employees]);

  useEffect(() => {
  const role =
    localStorage.getItem("userRole");

  if (
    role !== "ADMIN" &&
    role !== "Gérant"
  ) {
    router.push("/dashboard");
  }
}, []);

useEffect(() => {
  const storedRole =
    localStorage.getItem("userRole") || "";

  setUserRole(storedRole);
}, []);

const canManageEmployees =
  userRole === "ADMIN" ||
  userRole === "Gérant";

  const loadEmployees = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", {
          ascending: false,
        });

      if (error) throw error;

      setEmployees(data || []);
      setFilteredEmployees(data || []);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setRole("Production");
    setDateJoined("");
  };

  const createEmployee = async () => {
    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !dateJoined
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Informations manquantes",
text: "Veuillez remplir tous les champs."
      });

      return;
    }

    const confirm = await Swal.fire({
      icon: "question",
      title: "Créer cet employé ?",
      text: `${firstName} ${lastName}`,
      showCancelButton: true,
      confirmButtonText: "Create",
      cancelButtonText: "Annuler",
    });

    if (!confirm.isConfirmed) return;

    try {
      setCreating(true);

      const response = await fetch(
        "/api/employees/create",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phone,
            role,
            dateJoined,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        await Swal.fire({
          icon: "error",
          title: "Creation Failed",
          text: result.error,
        });

        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Employee Created",
        html: `
          <div style="text-align:left">
            <p><b>Name:</b> ${firstName} ${lastName}</p>
            <p><b>Email:</b> ${email}</p>
            <p><b>Password:</b> ${result.temporaryPassword}</p>
            <br/>
            <p style="color:#facc15">
              Save these credentials.
            </p>
          </div>
        `,
      });

      setShowModal(false);

      resetForm();

      await loadEmployees();
    } catch (error: any) {
      await Swal.fire({
        icon: "error",
        title: "Unexpected Error",
        text:
          error.message ||
          "Failed to create employee",
      });
    } finally {
      setCreating(false);
    }
  };
  const toggleStatus = async (
  employee: Employee
) => {
  const result = await Swal.fire({
    icon: "question",
    title:
      employee.status === "Active"
        ? "Deactivate Employee?"
        : "Activate Employee?",
    text: `${employee.first_name} ${employee.last_name}`,
    showCancelButton: true,
    confirmButtonText:
      employee.status === "Active"
        ? "Deactivate"
        : "Activate",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(
      "/api/employees/toggle-status",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          id: employee.id,
          status: employee.status,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    await Swal.fire({
      icon: "success",
      title: "Updated",
      text: `Employee is now ${data.status}`,
    });

    await loadEmployees();
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message,
    });
  }
};
const openEditModal = (
  employee: Employee
) => {
  setSelectedEmployee(employee);

  setEditFirstName(employee.first_name);
  setEditLastName(employee.last_name);
  setEditEmail(employee.email);
  setEditPhone(employee.phone);
  setEditRole(employee.role);
  setEditDateJoined(
    employee.date_joined?.split("T")[0] || ""
  );

  setShowEditModal(true);
};

const updateEmployee = async () => {
  if (!selectedEmployee) return;

  try {
    const response = await fetch(
      "/api/employees/edit",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          id: selectedEmployee.id,
          first_name: editFirstName,
          last_name: editLastName,
          email: editEmail,
          phone: editPhone,
          role: editRole,
          date_joined: editDateJoined,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    await Swal.fire({
      icon: "success",
      title: "Employee Updated",
    });

    setShowEditModal(false);

    await loadEmployees();
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message,
    });
  }
};

const resetPassword = async (
  employee: Employee
) => {
  if (!employee.auth_id) {
    Swal.fire({
      icon: "error",
      title: "Missing Auth ID",
    });

    return;
  }

  const confirm = await Swal.fire({
    icon: "warning",
    title: "Reset Password?",
    text: `${employee.first_name} ${employee.last_name}`,
    showCancelButton: true,
  });

  if (!confirm.isConfirmed) return;

  try {
    const response = await fetch(
      "/api/employees/reset-password",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          auth_id: employee.auth_id,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    await Swal.fire({
      icon: "success",
      title: "Password Reset",
      html: `
        <p>New Password:</p>
        <h2>${data.password}</h2>
      `,
    });
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message,
    });
  }
};

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Employees
          </h1>

{canManageEmployees && (
  <button
    onClick={() => setShowModal(true)}
    className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 px-5 py-3 rounded-2xl font-semibold shadow-sm transition"
  >
    + Ajouter un employé
  </button>
)}
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-slate-500">
                Nombre total d'employés
              </p>

              <h2 className="text-3xl font-bold text-slate-900">
                {employees.length}
              </h2>
            </div>

            <button
              onClick={loadEmployees}
              className="px-3 py-1 rounded-xl bg-yellow-100 text-yellow-700 hover:bg-yellow-200 text-sm font-medium"
            >
              Actualiser
            </button>
          </div>
        </div>

        <input
          type="text"
          placeholder="Rechercher un employé..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          className="w-full p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 text-left text-slate-700 font-semibold">
                  Nom 
                </th>
                <th className="p-4 text-left text-slate-700 font-semibold">
                  Email
                </th>
                <th className="p-4 text-left text-slate-700 font-semibold">
                  Téléphone
                </th>
                <th className="p-4 text-left text-slate-700 font-semibold">
                  Poste
                </th>
                <th className="p-4 text-left text-slate-700 font-semibold">
                  Status
                </th>
<th className="p-4 text-left text-slate-700 font-semibold">
  Date d'embauche
</th>

<th className="p-4 text-left text-slate-700 font-semibold">
  Actions
</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-6 text-center"
                  >
                    Chargement...
                  </td>
                </tr>
              ) : filteredEmployees.length ===
                0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-6 text-center"
                  >
                    Aucun employé trouvé
                  </td>
                </tr>
              ) : (
                filteredEmployees.map(
                  (employee) => (
                    <tr
                      key={employee.id}
                      className="border-t border-slate-100 hover:bg-slate-50 transition"
                    >
                      <td className="p-4">
                        {employee.first_name}{" "}
                        {employee.last_name}
                      </td>

                      <td className="p-4">
                        {employee.email}
                      </td>

                      <td className="p-4">
                        {employee.phone}
                      </td>

                      <td className="p-4">
                        {employee.role}
                      </td>

<td className="p-4">
  <span
    className={`px-3 py-1 rounded-full text-sm ${
      employee.status === "Active"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {employee.status}
  </span>
</td>

                      <td className="p-4">
                        {employee.date_joined
                          ? new Date(
                              employee.date_joined
                            ).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="p-4">
  <div className="flex gap-2 flex-wrap">
    <button
      onClick={() =>
        openEditModal(employee)
      }
      className="px-3 py-1 rounded-xl bg-blue-100 text-blue-700 hover:bg-blue-200 text-sm font-medium"
    >
      Modifier
    </button>

    <button
      onClick={() =>
        resetPassword(employee)
      }
      className="px-3 py-1 rounded-xl bg-yellow-100 text-yellow-700 hover:bg-yellow-200 text-sm font-medium"
    >
      Réinitialiser le mot de passe
    </button>

    <button
      onClick={() =>
        toggleStatus(employee)
      }
      className={`px-3 py-1 rounded-lg text-sm text-slate-900 ${
employee.status === "Active"
  ? "bg-red-100 text-red-700 hover:bg-red-200"
  : "bg-green-100 text-green-700 hover:bg-green-200"
      }`}
    >
      {employee.status === "Active"
        ? "Désactiver"
        : "Activer"}
    </button>
  </div>
</td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-slate-200">
            <h2 className="text-2xl font-bold mb-6">
              Add Employee
            </h2>

            <div className="grid gap-4">
              <input
                placeholder="Prénom"
                value={firstName}
                onChange={(e) =>
                  setFirstName(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />

              <input
                placeholder="Nom"
                value={lastName}
                onChange={(e) =>
                  setLastName(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />

              <input
                placeholder="Email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />

              <input
                placeholder="Téléphone"
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />

              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option>Production</option>
                <option>Responsable Sinistre</option>
                <option>Responsable Production</option>
                <option>Stagiaire</option>
                <option>Gérant</option>
              </select>

              <input
                type="date"
                value={dateJoined}
                onChange={(e) =>
                  setDateJoined(e.target.value)
                }
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() =>
                  setShowModal(false)
                }
                className="bg-slate-700 px-4 py-2 rounded-lg"
              >
                Annuler
              </button>

              <button
                onClick={createEmployee}
                disabled={creating}
                className="bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg font-semibold disabled:opacity-50"
              >
                {creating
                  ? "Création..."
                  : "Créer l'employé"}
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditModal && (
  <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
    <div className="bg-white rounded-2xl p-6 w-full max-w-lg border border-slate-200">
      <h2 className="text-2xl font-bold mb-6">
        Modifier l'employé
      </h2>

      <div className="grid gap-4">
        <input
          value={editFirstName}
          onChange={(e) =>
            setEditFirstName(e.target.value)
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <input
          value={editLastName}
          onChange={(e) =>
            setEditLastName(e.target.value)
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <input
          value={editEmail}
          onChange={(e) =>
            setEditEmail(e.target.value)
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <input
          value={editPhone}
          onChange={(e) =>
            setEditPhone(e.target.value)
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />

        <select
          value={editRole}
          onChange={(e) =>
            setEditRole(e.target.value)
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
          <option>Agent Production</option>
          <option>Responsable Sinistre</option>
          <option>Responsable Production</option>
          <option>Stagiaire</option>
          <option>Gérant</option>
        </select>

        <input
          type="date"
          value={editDateJoined}
          onChange={(e) =>
            setEditDateJoined(
              e.target.value
            )
          }
          className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button
          onClick={() =>
            setShowEditModal(false)
          }
          className="bg-slate-700 px-4 py-2 rounded-lg"
        >
          Annuler
        </button>

        <button
          onClick={updateEmployee}
          className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-lg"
        >
          Enregistrer les modifications
        </button>
      </div>
    </div>
  </div>
)}
    </AppLayout>
  );
}