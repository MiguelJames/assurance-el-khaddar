"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import AppLayout from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";

type AttendanceRecord = {
  id: string;
  work_date: string;
  entry_time: string | null;
  exit_time: string | null;
  worked_hours: number;
  status: string;
  break_start: string | null;
break_end: string | null;
total_break_minutes: number;
};

export default function AttendancePage() {
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [todayRecord, setTodayRecord] =
    useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<
    AttendanceRecord[]
  >([]);

  useEffect(() => {
    getUser();
  }, []);

  useEffect(() => {
    if (userId) {
      loadAttendance();
    }
  }, [userId]);

useEffect(() => {
  if (!userId) return;

  const interval = setInterval(() => {
    loadAttendance();
  }, 60000);

  return () => clearInterval(interval);
}, [userId]);

  const getUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setUserId(user.id);
    }
  };

  const loadAttendance = async () => {
const today = new Intl.DateTimeFormat(
  "en-CA",
  {
    timeZone: "Africa/Casablanca",
  }
).format(new Date());

    const { data: todayData } = await supabase
      .from("attendance")
      .select("*")
      .eq("user_id", userId)
      .eq("work_date", today)
      .maybeSingle();

    if (
  todayData &&
  todayData.status === "On Break" &&
  todayData.break_start
) {
  const activeMinutes = Math.floor(
    (Date.now() -
      new Date(
        todayData.break_start
      ).getTime()) /
      (1000 * 60)
  );

  const totalBreak =
    (todayData.total_break_minutes || 0) +
    activeMinutes;

  if (totalBreak >= 45) {
    await supabase
      .from("attendance")
      .update({
        break_start: null,
        break_end: new Date().toISOString(),
        total_break_minutes: 45,
        status: "Present",
      })
      .eq("id", todayData.id);

    todayData.status = "Present";
    todayData.break_start = null;
    todayData.break_end =
      new Date().toISOString();
    todayData.total_break_minutes = 45;
  }
}

setTodayRecord(todayData);

    const { data: historyData } = await supabase
      .from("attendance")
      .select("*")
      .eq("user_id", userId)
      .order("work_date", {
        ascending: false,
      });

    setHistory(historyData || []);
  };

  const checkIn = async () => {
    try {
      if (todayRecord) {
        await Swal.fire({
          icon: "warning",
title: "Entrée déjà enregistrée",
text: "Vous avez déjà pointé votre entrée aujourd'hui.",
        });

        return;
      }

      setLoading(true);

const today = new Intl.DateTimeFormat(
  "en-CA",
  {
    timeZone: "Africa/Casablanca",
  }
).format(new Date());

      const { error } = await supabase
        .from("attendance")
        .insert({
          user_id: userId,
          work_date: today,
          entry_time: new Date().toISOString(),
          status: "Présent",
          worked_hours: 0,
        });

      if (error) throw error;

      await Swal.fire({
        icon: "success",
title: "Entrée enregistrée",
text: "Votre présence a été enregistrée avec succès.",
      });

      loadAttendance();
    } catch (error: any) {
      await Swal.fire({
        icon: "error",
        title: "Erreur",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const checkOut = async () => {
    try {
      if (!todayRecord) {
        await Swal.fire({
          icon: "warning",
title: "Entrée non enregistrée",
text: "Vous devez pointer votre entrée avant votre sortie.",
        });

        return;
      }

      if (todayRecord.exit_time) {
        await Swal.fire({
          icon: "info",
title: "Sortie déjà enregistrée",
text: "Vous avez déjà pointé votre sortie aujourd'hui.",
        });

        return;
      }

      setLoading(true);

const rabatHour = Number(
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Casablanca",
    hour: "numeric",
    hour12: false,
  }).format(new Date())
);

if (rabatHour >= 19) {
  await Swal.fire({
    icon: "warning",
    title: "Fin de journée",
    text: "Après 19h, la sortie est gérée automatiquement.",
  });

  return;
}

      const exitTime = new Date();

      const entryTime = new Date(
        todayRecord.entry_time!
      );

const totalHours =
  (exitTime.getTime() -
    entryTime.getTime()) /
  (1000 * 60 * 60);

let breakMinutes =
  todayRecord.total_break_minutes || 0;

if (todayRecord.break_start) {
  const activeBreakMinutes = Math.floor(
    (Date.now() -
      new Date(
        todayRecord.break_start
      ).getTime()) /
      (1000 * 60)
  );

  breakMinutes += activeBreakMinutes;
}

const breakHours =
  breakMinutes / 60;

const workedHours = Math.max(
  totalHours - breakHours,
  0
);

      const { error } = await supabase
        .from("attendance")
        .update({
          exit_time: exitTime.toISOString(),
          worked_hours: Number(
            workedHours.toFixed(2)
          ),
          status: "Sortie enregistrée",
        })
        .eq("id", todayRecord.id);

      if (error) throw error;

      await Swal.fire({
        icon: "success",
title: "Sortie enregistrée",
text: `${workedHours.toFixed(2)} heures travaillées aujourd'hui`,
      });

      loadAttendance();
    } catch (error: any) {
      await Swal.fire({
        icon: "error",
        title: "Erreur",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };


const startBreak = async () => {
  if (!todayRecord) return;
  if (
  (todayRecord.total_break_minutes || 0) >= 45
) {
  await Swal.fire({
    icon: "warning",
    title: "Limite atteinte",
    text: "Vous avez déjà utilisé vos 45 minutes de pause.",
  });

  return;
}

  const { error } = await supabase
    .from("attendance")
.update({
  break_start: new Date().toISOString(),
  break_end: null,
  status: "On Break",
})
    .eq("id", todayRecord.id);

  if (error) {
    Swal.fire("Error", error.message, "error");
    return;
  }

  await loadAttendance();

  Swal.fire(
    "Pause commencée",
    "",
    "success"
  );
};

const endBreak = async () => {
  if (
    !todayRecord ||
    !todayRecord.break_start
  )
    return;

  const start = new Date(
    todayRecord.break_start
  );

  const end = new Date();

  const breakMinutes = Math.floor(
    (end.getTime() - start.getTime()) /
      (1000 * 60)
  );

const totalBreakMinutes =
  (todayRecord.total_break_minutes || 0) +
  breakMinutes;

if (totalBreakMinutes > 45) {
  await Swal.fire({
    icon: "warning",
    title: "Pause dépassée",
    text: "La pause maximale est de 45 minutes.",
  });

  return;
}

  const { error } = await supabase
    .from("attendance")
    .update({
      break_start: null,
      break_end: end.toISOString(),
      total_break_minutes:
        totalBreakMinutes,
      status: "Présent",
    })
    .eq("id", todayRecord.id);

  if (error) {
    Swal.fire(
      "Error",
      error.message,
      "error"
    );
    return;
  }

  await loadAttendance();

  Swal.fire(
    "Pause terminée",
    `${breakMinutes} minutes`,
    "success"
  );
};

  return (
    <AppLayout>
      <div className="space-y-8">
        <h1 className="text-4xl font-bold text-slate-900">
  Attendance
</h1>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            Statut du jour
          </h2>

<div className="mt-6 space-y-3">
  <p className="text-slate-700">
    Status:{" "}
    <span className="font-semibold">
      {todayRecord
        ? todayRecord.status
        : "Non pointé"}
    </span>
  </p>

  {todayRecord?.entry_time && (
    <p className="text-slate-500">
      Heure d'entrée :{" "}
      {new Date(
        todayRecord.entry_time
      ).toLocaleTimeString()}
    </p>
  )}

  {todayRecord?.exit_time && (
    <p className="text-slate-500">
      Heure de sortie :{" "}
      {new Date(
        todayRecord.exit_time
      ).toLocaleTimeString()}
    </p>
  )}

{todayRecord && (
  <p className="text-slate-500">
    Temps de pause :{" "}
    {todayRecord.status === "On Break"
      ? (
          (todayRecord.total_break_minutes || 0) +
          Math.floor(
            (Date.now() -
              new Date(
                todayRecord.break_start!
              ).getTime()) /
              (1000 * 60)
          )
        )
      : todayRecord.total_break_minutes || 0}{" "}
    minutes
  </p>
)}

  {todayRecord?.worked_hours !== undefined &&
    todayRecord?.worked_hours > 0 && (
      <p className="text-slate-500">
        Heures travaillées :{" "}
        {todayRecord.worked_hours}
      </p>
  )}
</div>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={checkIn}
              disabled={
                loading || !!todayRecord
              }
              className="bg-green-600 hover:bg-green-700 text-slate-700 px-6 py-3 rounded-2xl font-semibold shadow-sm disabled:opacity-50"
            >
              Pointer l'entrée
            </button>

<button
  onClick={startBreak}
disabled={
  loading ||
  !todayRecord ||
  !!todayRecord.exit_time ||
  todayRecord.status === "On Break" ||
  (todayRecord.total_break_minutes || 0) >= 45
}
  className="bg-amber-500 hover:bg-amber-600 text-slate-700 px-6 py-3 rounded-2xl font-semibold shadow-sm disabled:opacity-50"
>
  Commencer la pause
</button>

<button
  onClick={endBreak}
  disabled={
    loading ||
    !todayRecord ||
    todayRecord.status !== "On Break"
  }
  className="bg-blue-600 hover:bg-blue-700 text-slate-700 px-6 py-3 rounded-2xl font-semibold shadow-sm disabled:opacity-50"
>
  Terminer la pause
</button>

            <button
              onClick={checkOut}
              disabled={
  loading ||
  !todayRecord ||
  !!todayRecord.exit_time ||
  todayRecord.status === "On Break"
}
              className="bg-red-600 hover:bg-red-700 text-slate-700 px-6 py-3 rounded-2xl font-semibold shadow-sm disabled:opacity-50"
            >
              Pointer la sortie
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">
              Historique des présences
            </h2>
          </div>

          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-4">
                  Date
                </th>
                <th className="text-left p-4">
                  Entrée
                </th>
                <th className="text-left p-4">
                  Sortie
                </th>
                <th className="text-left p-4">
                  Heures
                </th>
                <th className="text-left p-4">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-4 text-center"
                  >
                    Aucun enregistrement de présence trouvé
                  </td>
                </tr>
              ) : (
                history.map((record) => (
                  <tr
                    key={record.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-4">
                      {record.work_date}
                    </td>

                    <td className="p-4">
                      {record.entry_time
                        ? new Date(
                            record.entry_time
                          ).toLocaleTimeString()
                        : "-"}
                    </td>

                    <td className="p-4">
                      {record.exit_time
                        ? new Date(
                            record.exit_time
                          ).toLocaleTimeString()
                        : "-"}
                    </td>

                    <td className="p-4">
                      {record.worked_hours ??
                        0}
                    </td>

<td className="p-4">
  {record.status === "Present" && (
    <span className="px-3 py-1 rounded-full text-sm bg-green-500/20 text-green-400">
      Présent
    </span>
  )}

{record.status === "On Break" && (
  <span className="px-3 py-1 rounded-full text-sm bg-amber-500/20 text-amber-400">
    En pause
  </span>
)}

  {record.status === "Checked Out" && (
    <span className="px-3 py-1 rounded-full text-sm bg-blue-500/20 text-blue-400">
      Sortie enregistrée
    </span>
  )}

  {record.status === "Auto Checked Out" && (
    <span className="px-3 py-1 rounded-full text-sm bg-orange-500/20 text-orange-400">
      Auto Sortie enregistrée
    </span>
  )}

  {record.status === "Absent" && (
    <span className="px-3 py-1 rounded-full text-sm bg-red-500/20 text-red-400">
      Absent
    </span>
  )}

{![
  "Present",
  "On Break",
  "Checked Out",
  "Auto Checked Out",
  "Absent",
].includes(record.status) && (
  <span className="px-3 py-1 rounded-full text-sm bg-slate-500/20 text-slate-700">
    {record.status}
  </span>
)}
</td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}