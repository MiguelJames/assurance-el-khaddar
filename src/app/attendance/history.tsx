"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";

type AttendanceRecord = {
  id: string;
  work_date: string;
  entry_time: string | null;
  exit_time: string | null;
  worked_hours: number | null;
  status: string;
};

export default function AttendanceHistoryPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttendanceHistory();
  }, []);

  const loadAttendanceHistory = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("attendance")
      .select("*")
      .eq("user_id", user.id)
      .order("work_date", { ascending: false });

    console.log("ATTENDANCE HISTORY:", data);
    console.log("ATTENDANCE ERROR:", error);

    if (!error) {
      setRecords(data || []);
    }

    setLoading(false);
  };

  return (
    <AppLayout>
      <div className="p-8 text-white">
        <h1 className="text-4xl font-bold">
          Attendance History
        </h1>

        <p className="text-slate-400 mt-2">
          View all attendance records
        </p>

        <div className="mt-8 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-800">
              <tr>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Check In</th>
                <th className="p-4 text-left">Check Out</th>
                <th className="p-4 text-left">Hours</th>
                <th className="p-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td className="p-4">
                    Loading...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td className="p-4">
                    No attendance records found
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4">
                      {new Date(
                        record.work_date
                      ).toLocaleDateString()}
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
                      {record.worked_hours || 0}
                    </td>

<td className="p-4">
  {record.status === "Present" && (
    <span className="px-3 py-1 rounded-full text-sm bg-green-500/20 text-green-400">
      Present
    </span>
  )}

  {record.status === "Checked Out" && (
    <span className="px-3 py-1 rounded-full text-sm bg-blue-500/20 text-blue-400">
      Checked Out
    </span>
  )}

  {record.status === "On Break" && (
  <span className="px-3 py-1 rounded-full text-sm bg-amber-500/20 text-amber-400">
    On Break
  </span>
)}

  {record.status === "Auto Checked Out" && (
    <span className="px-3 py-1 rounded-full text-sm bg-orange-500/20 text-orange-400">
      Auto Checked Out
    </span>
  )}

  {record.status === "Absent" && (
    <span className="px-3 py-1 rounded-full text-sm bg-red-500/20 text-red-400">
      Absent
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