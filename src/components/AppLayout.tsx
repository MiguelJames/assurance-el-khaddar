"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [checking, setChecking] =
    useState(true);

  const [userName, setUserName] =
    useState("");

  const [userRole, setUserRole] =
    useState("");

  useEffect(() => {
    const role =
      localStorage.getItem("userRole");

    const userId =
      localStorage.getItem("userId");

    const name =
      localStorage.getItem("userName");

    setUserRole(role || "");
    setUserName(name || "");

    if (!role || !userId) {
      router.replace("/login");
      return;
    }

    const employeePages = [
      "/employees",
    ];

    const attendanceManagerPages = [
      "/attendance/history",
    ];

    const canManageEmployees =
      role === "ADMIN" ||
      role === "Gérant";

    const canSeeAllAttendance =
      role === "ADMIN" ||
      role === "Gérant" ||
      role ===
        "Responsable Production" ||
      role ===
        "Responsable Sinistre";

    if (
      employeePages.some((page) =>
        pathname.startsWith(page)
      ) &&
      !canManageEmployees
    ) {
      router.replace("/dashboard");
      return;
    }

    if (
      attendanceManagerPages.some(
        (page) =>
          pathname.startsWith(page)
      ) &&
      !canSeeAllAttendance
    ) {
      router.replace("/dashboard");
      return;
    }

    setChecking(false);
  }, [pathname, router]);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />

          <p className="mt-5 text-slate-600 font-medium">
            Loading workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* TOP BAR */}
        <header
          className="
            h-20
            bg-white
            border-b
            border-slate-200
            px-8
            flex
            items-center
            justify-between
            sticky
            top-0
            z-40
            shadow-sm
          "
        >
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Assurance El Khaddar
            </h1>

            <p className="text-sm text-slate-500">
              Internal Management Platform
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="
                hidden
                md:flex
                items-center
                gap-3
                bg-white
                border
                border-slate-200
                rounded-2xl
                px-4
                py-2
                shadow-sm
              "
            >
              <div
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-gradient-to-br
                  from-blue-600
                  to-blue-500
                  flex
                  items-center
                  justify-center
                  text-white
                  font-bold
                "
              >
                {userName
                  ? userName.charAt(0)
                  : "U"}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {userName}
                </p>

                <p className="text-xs text-slate-500">
                  {userRole}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main
          className="
            flex-1
            overflow-y-auto
            p-8
            bg-slate-100
          "
        >
          {children}
        </main>
      </div>
    </div>
  );
}