"use client";

import { useState } from "react";
import AppLayout from "@/components/AppLayout";

export default function CompressPage() {

  const [file, setFile] = useState<File | null>(null);

  return (
    <AppLayout>

      <h1 className="text-5xl font-bold">
        Compress PDF
      </h1>

      <p className="text-slate-400 mt-3">
        Reduce PDF file size while maintaining quality
      </p>


      <div className="
        mt-10
        max-w-xl
        bg-slate-900
        border
        border-slate-800
        rounded-2xl
        p-8
      ">

        <label className="block mb-4 font-semibold">
          Upload PDF
        </label>


        <input
          type="file"
          accept="application/pdf"
          onChange={(e) =>
            setFile(
              e.target.files?.[0] || null
            )
          }
          className="
            block
            w-full
            text-slate-400
            file:bg-yellow-500
            file:text-slate-900
            file:px-4
            file:py-2
            file:rounded-lg
            file:border-none
            file:font-semibold
          "
        />


        {file && (
          <div className="mt-5 text-green-400">
            Selected file:
            <br />
            {file.name}
          </div>
        )}


<button
  disabled={!file}
  onClick={async () => {
    const response = await fetch(
      "/api/pdf/compress",
      {
        method: "POST",
      }
    );

    const data =
      await response.json();

    alert(data.message);
  }}
  className="
    mt-8
    bg-yellow-500
    text-slate-900
    px-6
    py-3
    rounded-xl
    font-semibold
    disabled:opacity-50
  "
>
  Compress PDF
</button>


      </div>

    </AppLayout>
  );
}