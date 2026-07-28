"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Sidebar() {
  const router = useRouter();

  const [role, setRole] = useState("");
  const [userName, setUserName] =
    useState("");

  useEffect(() => {
    setRole(
      localStorage.getItem("userRole") ||
        ""
    );

    setUserName(
      localStorage.getItem("userName") ||
        ""
    );
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();

    localStorage.clear();

    router.push("/login");
  };

  const canManageEmployees =
    role === "ADMIN" ||
    role === "Gérant";

  const roleLabel =
    role === "ADMIN"
      ? "Administrateur"
      : role === "Gérant"
      ? "Gérant"
      : role;

  return (
    <aside
      className="
        w-72
        bg-white
        border-r
        border-slate-200
        flex
        flex-col
        justify-between
        shadow-sm
      "
    >
      <div>
        <div className="p-6 border-b border-slate-200">
          <div
            className="
              w-14
              h-14
              rounded-2xl
              bg-gradient-to-br
              from-blue-600
              to-green-500
              flex
              items-center
              justify-center
              text-white
              text-2xl
              mb-4
            "
          >
            🛡️
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            Assurance El Khaddar
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Plateforme de Gestion
          </p>

          {userName && (
            <div
              className="
                mt-5
                bg-slate-50
                rounded-xl
                p-3
              "
            >
              <p className="text-xs text-slate-500">
                Connecté en tant que
              </p>

              <p className="font-semibold text-slate-800">
                {userName}
              </p>

              <span
                className="
                  inline-block
                  mt-2
                  px-3
                  py-1
                  rounded-full
                  text-xs
                  bg-blue-100
                  text-blue-700
                "
              >
                {roleLabel}
              </span>
            </div>
          )}
        </div>

        <nav className="p-4 space-y-2">
          <Link
            href="/dashboard"
            className="
              block
              px-4
              py-3
              rounded-xl
              text-slate-700
              hover:bg-blue-50
              hover:text-blue-700
              transition
            "
          >
            📊 Tableau de bord
          </Link>

          {canManageEmployees && (
            <Link
              href="/employees"
              className="
                block
                px-4
                py-3
                rounded-xl
                text-slate-700
                hover:bg-blue-50
                hover:text-blue-700
                transition
              "
            >
              👥 Employés
            </Link>
          )}

          <Link
            href="/attendance"
            className="
              block
              px-4
              py-3
              rounded-xl
              text-slate-700
              hover:bg-blue-50
              hover:text-blue-700
              transition
            "
          >
            ⏱ Présence
          </Link>

          
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200">
        <button
          onClick={logout}
          className="
            w-full
            bg-red-500
            hover:bg-red-600
            text-white
            p-3
            rounded-xl
            font-semibold
            transition
          "
        >
          Déconnexion
        </button>
      </div>
    </aside>
  );
}