"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleLogin = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        setError(
          "Adresse e-mail ou mot de passe incorrect."
        );
        setLoading(false);
        return;
      }

      const userId =
        data.user?.id;

console.log("AUTH USER ID:", userId);

      if (!userId) {
        setError(
          "Utilisateur introuvable."
        );
        setLoading(false);
        return;
      }

      const {
        data: employee,
        error: employeeError,
      } = await supabase
        .from("users")
        .select("*")
        .eq("auth_id", userId)
        .single();

      if (
        employeeError ||
        !employee
      ) {
        await supabase.auth.signOut();

        setError(
          "Profil employé introuvable."
        );

        setLoading(false);
        return;
      }

      if (
        employee.status !== "Active"
      ) {
        await supabase.auth.signOut();

        setError(
          "Votre compte est désactivé."
        );

        setLoading(false);
        return;
      }

      localStorage.setItem(
        "userRole",
        employee.role
      );

      localStorage.setItem(
        "userId",
        employee.id
      );

      localStorage.setItem(
        "userName",
        `${employee.first_name} ${employee.last_name}`
      );

      localStorage.setItem(
        "userStatus",
        employee.status
      );

console.log(
  "EMPLOYEE MUST CHANGE:",
  employee.must_change_password
);

console.log(
  "EMPLOYEE RECORD:",
  employee
);

      if (
        employee.must_change_password
      ) {
        const {
          value: newPassword,
        } = await Swal.fire({
          title:
            "Changer votre mot de passe",
          html: `
            <input id="newPass" type="password" class="swal2-input" placeholder="Nouveau mot de passe">
            <input id="confirmPass" type="password" class="swal2-input" placeholder="Confirmer le mot de passe">
          `,
          confirmButtonText:
            "Mettre à jour",
          allowOutsideClick: false,
          allowEscapeKey: false,
          preConfirm: () => {
            const pass1 = (
              document.getElementById(
                "newPass"
              ) as HTMLInputElement
            ).value;

            const pass2 = (
              document.getElementById(
                "confirmPass"
              ) as HTMLInputElement
            ).value;

            if (
              !pass1 ||
              !pass2
            ) {
              Swal.showValidationMessage(
                "Veuillez remplir les deux champs."
              );
              return false;
            }

            if (
              pass1.length < 8
            ) {
              Swal.showValidationMessage(
                "Minimum 8 caractères."
              );
              return false;
            }

            if (
              pass1 !== pass2
            ) {
              Swal.showValidationMessage(
                "Les mots de passe ne correspondent pas."
              );
              return false;
            }

            return pass1;
          },
        });

        if (newPassword) {
          const {
            error:
              passwordError,
          } =
            await supabase.auth.updateUser(
              {
                password:
                  newPassword,
              }
            );

          if (
            passwordError
          ) {
            await Swal.fire(
              "Erreur",
              passwordError.message,
              "error"
            );

            return;
          }

console.log(
  "TRYING TO UPDATE AUTH ID:",
  userId
);

const { data: debugUser } = await supabase
  .from("users")
  .select("id, email, auth_id, must_change_password")
  .eq("auth_id", userId);

console.log(
  "MATCHING USERS:",
  debugUser
);

const { data: updatedRows, error: updateError } =
  await supabase
    .from("users")
    .update({
      must_change_password: false,
    })
    .eq("auth_id", userId)
    .select();

console.log(
  "UPDATED ROWS:",
  updatedRows
);

console.log(
  "UPDATE ERROR:",
  updateError
);

          await Swal.fire(
            "Succès",
            "Mot de passe mis à jour avec succès.",
            "success"
          );
        }
      }

      router.push(
        "/dashboard"
      );
    } catch (err: any) {
      setError(
        err.message ||
          "Connexion impossible."
      );
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen flex">
      {/* LEFT SIDE */}

      <div
        className="
          hidden
          lg:flex
          flex-col
          justify-center
          w-1/2
          bg-gradient-to-br
          from-blue-700
          via-blue-600
          to-green-600
          text-white
          p-16
        "
      >
        <h1 className="text-6xl font-bold leading-tight">
          Assurance
          <br />
          El Khaddar
        </h1>

        <p className="mt-6 text-xl text-blue-100">
          Plateforme de Gestion
          Interne
        </p>

        <div className="mt-12 space-y-4 text-lg">
          <div>
            ✓ Gestion des employés
          </div>

          <div>
            ✓ Gestion de présence
          </div>

          <div>
            ✓ Rapports quotidiens
          </div>

          <div>
            ✓ Administration
            sécurisée
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}

      <div
        className="
          flex
          items-center
          justify-center
          w-full
          lg:w-1/2
          bg-slate-50
          p-8
        "
      >
        <div
          className="
            w-full
            max-w-md
            bg-white
            rounded-3xl
            shadow-2xl
            p-10
          "
        >
          <div className="text-center">
            <div
              className="
                w-20
                h-20
                bg-yellow-400
                rounded-2xl
                flex
                items-center
                justify-center
                mx-auto
                mb-6
                text-3xl
              "
            >
              🛡️
            </div>

            <h2 className="text-3xl font-bold text-slate-800">
              Connexion
            </h2>

            <p className="text-slate-500 mt-2">
              Accédez à votre espace
              de travail
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-5"
          >
            <div>
              <label className="block mb-2 text-slate-700 font-medium">
                Adresse e-mail
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-slate-300
                  rounded-xl
                  p-4
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                "
              />
            </div>

            <div>
              <label className="block mb-2 text-slate-700 font-medium">
                Mot de passe
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-slate-300
                  rounded-xl
                  p-4
                  outline-none
                  focus:ring-2
                  focus:ring-blue-500
                "
              />
            </div>

            {error && (
              <div
                className="
                  bg-red-50
                  border
                  border-red-200
                  text-red-600
                  p-3
                  rounded-xl
                  text-sm
                "
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                bg-blue-600
                hover:bg-blue-700
                text-white
                p-4
                rounded-xl
                font-semibold
                transition
                disabled:opacity-50
              "
            >
              {loading
                ? "Connexion..."
                : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}