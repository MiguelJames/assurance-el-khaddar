"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import AppLayout from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";

type Report = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  status: string;
  report_date: string;
  created_at: string;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;

  users?: {
    first_name: string;
    last_name: string;
    role: string;
  };
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);

  const [selectedReport, setSelectedReport] =
    useState<Report | null>(null);

const [showPreview, setShowPreview] =
  useState(false);

const [role, setRole] =
  useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] =
    useState("");

    const [showEditModal, setShowEditModal] =
  useState(false);

const [editingReport, setEditingReport] =
  useState<Report | null>(null);

const [editTitle, setEditTitle] =
  useState("");

const [editDescription,
  setEditDescription] =
  useState("");

useEffect(() => {
  const storedRole =
    localStorage.getItem("userRole");

  setRole(storedRole);

  loadReports();
}, []);

  const loadReports = async () => {
    setLoading(true);

const { data } = await supabase
  .from("reports")
  .select(`
    *,
    users (
      first_name,
      last_name,
      role
    )
  `)
  .order("created_at", {
    ascending: false,
  });

    setReports(data || []);
    setLoading(false);
  };

const createReport = async () => {
  if (!title || !description) {
    Swal.fire({
      icon: "warning",
      title: "Missing Information",
      text: "Please fill all fields",
    });

    return;
  }

  try {
    const employeeId =
      localStorage.getItem("userId");

    if (!employeeId) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Employee session not found",
      });

      return;
    }

    const { error } = await supabase
      .from("reports")
      .insert({
        user_id: employeeId,
        title,
        description,
        status: "Pending",
        report_date: new Date()
          .toISOString()
          .split("T")[0],
      });

    if (error) throw error;

    await Swal.fire({
      icon: "success",
      title: "Report Submitted",
      text: "Daily report created successfully",
    });

    setTitle("");
    setDescription("");
    setShowModal(false);

    loadReports();
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message,
    });
  }
};

  const approveReport = async (
    reportId: string
  ) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("reports")
      .update({
        status: "Approved",
        approved_by: user?.id,
        approved_at:
          new Date().toISOString(),
      })
      .eq("id", reportId);

    if (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Approved",
      text: "Report approved successfully",
    });

    setShowPreview(false);
    loadReports();
  };

  const rejectReport = async (
    reportId: string
  ) => {
    const result = await Swal.fire({
      title: "Reject Report",
      input: "textarea",
      inputLabel: "Reason",
      inputPlaceholder:
        "Enter rejection reason...",
      showCancelButton: true,
    });

    if (!result.isConfirmed) return;

    const { error } = await supabase
      .from("reports")
      .update({
        status: "Rejected",
        rejection_reason:
          result.value,
      })
      .eq("id", reportId);

    if (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Rejected",
      text: "Report rejected",
    });

    setShowPreview(false);
    loadReports();
  };
  const openEditReport = (
  report: Report
) => {
  setEditingReport(report);

  setEditTitle(report.title);

  setEditDescription(
    report.description
  );

  setShowEditModal(true);
};
const updateReport = async () => {
  if (!editingReport) return;

  const { error } = await supabase
    .from("reports")
    .update({
      title: editTitle,
      description: editDescription,
    })
    .eq("id", editingReport.id);

  if (error) {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: error.message,
    });
    return;
  }

  Swal.fire({
    icon: "success",
    title: "Updated",
    text: "Report updated successfully",
  });

  setShowEditModal(false);
  setEditingReport(null);

  loadReports();
};

  return (
    <AppLayout>
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold">
          Daily Reports
        </h1>

        <button
          onClick={() =>
            setShowModal(true)
          }
          className="bg-yellow-500 text-slate-900 px-5 py-3 rounded-xl font-semibold"
        >
          + New Report
        </button>
      </div>

      <div className="mt-8 bg-slate-900 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-800">
            <tr>
              <th className="p-4 text-left">
                Title
              </th>
              
              <th className="p-4 text-left">
  Submitted By
</th>

              <th className="p-4 text-left">
                Status
              </th>

              <th className="p-4 text-left">
                Created
              </th>

              <th className="p-4 text-left">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="p-4">
                  Loading...
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td className="p-4">
                  No reports found
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  className="border-t border-slate-800"
                >
                  <td className="p-4 font-medium">
                    {report.title}
                  </td>

                  <td className="p-4">
  {report.users
    ? `${report.users.first_name} ${report.users.last_name}`
    : "Unknown User"}
</td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        report.status ===
                        "Approved"
                          ? "bg-green-500/20 text-green-400"
                          : report.status ===
                            "Rejected"
                          ? "bg-red-500/20 text-red-400"
                          : "bg-yellow-500/20 text-yellow-400"
                      }`}
                    >
                      {report.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {new Date(
                      report.created_at
                    ).toLocaleDateString()}
                  </td>

                  <td className="p-4">
  <div className="flex gap-2">
    <button
      onClick={() => {
        setSelectedReport(
          report
        );
        setShowPreview(
          true
        );
      }}
      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
    >
      View
    </button>

    {(role === "admin" ||
      role === "Gerant" ||
      (report.status === "Pending" &&
        report.user_id ===
          localStorage.getItem(
            "userId"
          ))) && (
      <button
        onClick={() =>
          openEditReport(report)
        }
        className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 px-4 py-2 rounded-lg"
      >
        Edit
      </button>
    )}
  </div>
</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showPreview &&
        selectedReport && (
          <div className="fixed inset-0 bg-black/70 flex justify-end z-50">
            <div className="w-full max-w-2xl h-full bg-slate-900 p-8 overflow-y-auto">

              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">
                  Report Details
                </h2>

                <button
                  onClick={() => {
                    setShowPreview(
                      false
                    );
                    setSelectedReport(
                      null
                    );
                  }}
                  className="bg-slate-700 px-4 py-2 rounded-lg"
                >
                  Close
                </button>
              </div>

              <div className="mt-8 space-y-6">

                <div>
                  <p className="text-slate-400 mb-2">
                    Title
                  </p>

                  <div className="bg-slate-800 p-4 rounded-xl">
                    {
                      selectedReport.title
                    }
                  </div>
                </div>

                <div>
                  <p className="text-slate-400 mb-2">
                    Status
                  </p>

                  <div className="bg-slate-800 p-4 rounded-xl">
                    {
                      selectedReport.status
                    }
                  </div>
                </div>

                <div>
                  <p className="text-slate-400 mb-2">
                    Created
                  </p>

                  <div className="bg-slate-800 p-4 rounded-xl">
                    {new Date(
                      selectedReport.created_at
                    ).toLocaleString()}
                  </div>
                </div>

                <div>
                  <p className="text-slate-400 mb-2">
                    Description
                  </p>

                  <div className="bg-slate-800 p-4 rounded-xl whitespace-pre-wrap leading-relaxed min-h-[200px]">
                    {
                      selectedReport.description
                    }
                  </div>
                </div>

                {selectedReport.rejection_reason && (
                  <div>
                    <p className="text-red-400 mb-2">
                      Rejection Reason
                    </p>

                    <div className="bg-red-500/10 border border-red-500 p-4 rounded-xl">
                      {
                        selectedReport.rejection_reason
                      }
                    </div>
                  </div>
                )}

                {selectedReport.status === "Pending" &&
 (role === "admin" ||
  role === "Gerant") && (
                  <div className="flex gap-4 pt-6">

                    <button
                      onClick={() =>
                        approveReport(
                          selectedReport.id
                        )
                      }
                      className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-xl font-semibold"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        rejectReport(
                          selectedReport.id
                        )
                      }
                      className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl font-semibold"
                    >
                      Reject
                    </button>

                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 p-6 rounded-2xl w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-6">
              Create Daily Report
            </h2>

            <div className="grid gap-4">
              <input
                placeholder="Report Title"
                value={title}
                onChange={(e) =>
                  setTitle(
                    e.target.value
                  )
                }
                className="p-3 rounded-xl bg-slate-800"
              />

              <textarea
                rows={6}
                placeholder="What did you do today?"
                value={description}
                onChange={(e) =>
                  setDescription(
                    e.target.value
                  )
                }
                className="p-3 rounded-xl bg-slate-800"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() =>
                  setShowModal(false)
                }
                className="bg-slate-700 px-4 py-2 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={createReport}
                className="bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg font-semibold"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditModal && editingReport && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-slate-900 p-6 rounded-2xl w-full max-w-lg">

      <h2 className="text-2xl font-bold mb-6">
        Edit Report
      </h2>

      <div className="grid gap-4">

        <input
          value={editTitle}
          onChange={(e) =>
            setEditTitle(e.target.value)
          }
          className="p-3 rounded-xl bg-slate-800"
        />

        <textarea
          rows={6}
          value={editDescription}
          onChange={(e) =>
            setEditDescription(e.target.value)
          }
          className="p-3 rounded-xl bg-slate-800"
        />

      </div>

      <div className="flex justify-end gap-3 mt-6">

        <button
          onClick={() =>
            setShowEditModal(false)
          }
          className="bg-slate-700 px-4 py-2 rounded-lg"
        >
          Cancel
        </button>

        <button
          onClick={updateReport}
          className="bg-yellow-500 text-slate-900 px-4 py-2 rounded-lg font-semibold"
        >
          Save Changes
        </button>

      </div>

    </div>
  </div>
)}
    </AppLayout>
  );
}