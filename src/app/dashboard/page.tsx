"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function DashboardPage() {
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [checkedOutToday, setCheckedOutToday] = useState(0);
  const [absentToday, setAbsentToday] = useState(0);
  const [reportsToday, setReportsToday] = useState(0);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const today = new Intl.DateTimeFormat(
  "en-CA",
  {
    timeZone: "Africa/Casablanca",
  }
).format(new Date());

    const { data: employees } = await supabase
      .from("users")
      .select("*");

    const { data: attendance } = await supabase
      .from("attendance")
      .select("*")
      .eq("work_date", today);

    const { data: reports } = await supabase
      .from("reports")
      .select("*");

    const total = employees?.length || 0;

    const present =
  attendance?.filter(
    (a) =>
      a.status === "Present" ||
      a.status === "On Break"
  ).length || 0;

const checkedOut =
  attendance?.filter(
    (a) =>
      a.status === "Checked Out" ||
      a.status === "Auto Checked Out"
  ).length || 0;

/*
Employees that worked today:
Present
On Break
Checked Out
Auto Checked Out
*/
const workedToday =
  attendance?.length || 0;

/*
Absent = employee that never checked in
*/
const absent = Math.max(
  total - workedToday,
  0
);

    setTotalEmployees(total);
    setPresentToday(present);
    setCheckedOutToday(checkedOut);
    setAbsentToday(absent < 0 ? 0 : absent);
    setReportsToday(reports?.length || 0);
  };

  const pieData = [
    {
      name: "Présents",
      value: presentToday,
    },
    {
      name: "Sortis",
      value: checkedOutToday,
    },
    {
      name: "Absents",
      value: absentToday,
    },
  ];

  const barData = [
    {
      name: "Employés",
      value: totalEmployees,
    },
    {
      name: "Présents",
      value: presentToday,
    },
    {
      name: "Sortis",
      value: checkedOutToday,
    },
    {
      name: "Absents",
      value: absentToday,
    },
    {
      name: "Rapports",
      value: reportsToday,
    },
  ];

  const COLORS = [
    "#10b981",
    "#3b82f6",
    "#ef4444",
  ];

  return (
    <AppLayout>
      <div>
        <div className="mb-10">
          <p className="text-blue-600 font-semibold">
            Assurance El Khaddar
          </p>

          <h1 className="text-5xl font-bold text-slate-800 mt-2">
            Tableau de Bord
          </h1>

          <p className="text-slate-500 mt-3 text-lg">
            Vue globale de l'activité de l'entreprise
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <p className="text-slate-500">
              Total Employés
            </p>

            <h2 className="text-4xl font-bold text-slate-800 mt-3">
              {totalEmployees}
            </h2>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-6 shadow-lg text-white">
            <p className="opacity-90">
              Présents
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {presentToday}
            </h2>
          </div>

          <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-3xl p-6 shadow-lg text-white">
            <p className="opacity-90">
              Sortis
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {checkedOutToday}
            </h2>
          </div>

          <div className="bg-gradient-to-r from-red-500 to-rose-600 rounded-3xl p-6 shadow-lg text-white">
            <p className="opacity-90">
              Absents
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {absentToday}
            </h2>
          </div>

          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-3xl p-6 shadow-lg text-white">
            <p className="opacity-90">
              Rapports
            </p>

            <h2 className="text-4xl font-bold mt-3">
              {reportsToday}
            </h2>
          </div>

        </div>

        <div className="grid lg:grid-cols-2 gap-8 mt-10">

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">
              Répartition des Présences
            </h2>

            <ResponsiveContainer
              width="100%"
              height={350}
            >
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  outerRadius={120}
                  label
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">
              Statistiques Générales
            </h2>

            <ResponsiveContainer
              width="100%"
              height={350}
            >
              <BarChart data={barData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="value"
                  fill="#2563eb"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mt-10">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Résumé du Jour
          </h2>

          <div className="grid md:grid-cols-2 gap-4 text-lg">

            <div className="bg-green-50 border border-green-200 p-4 rounded-2xl">
              ✅ Employés Présents :{" "}
              <strong>{presentToday}</strong>
            </div>

            <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl">
              🚪 Employés Sortis :{" "}
              <strong>{checkedOutToday}</strong>
            </div>

            <div className="bg-red-50 border border-red-200 p-4 rounded-2xl">
              ❌ Employés Absents :{" "}
              <strong>{absentToday}</strong>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-2xl">
              📝 Rapports Soumis :{" "}
              <strong>{reportsToday}</strong>
            </div>

          </div>
        </div>

      </div>
    </AppLayout>
  );
}