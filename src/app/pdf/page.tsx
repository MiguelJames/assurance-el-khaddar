"use client";

import AppLayout from "@/components/AppLayout";
import Link from "next/link";

const tools = [
  {
    title: "Compress PDF",
    description: "Reduce PDF file size while keeping quality",
    href: "/pdf/compress",
  },
  {
    title: "Merge PDFs",
    description: "Combine multiple PDF files into one document",
    href: "/pdf/merge",
  },
  {
    title: "Split PDF",
    description: "Extract pages from a PDF document",
    href: "/pdf/split",
  },
  {
    title: "PDF to Word",
    description: "Convert PDF files into editable Word documents",
    href: "/pdf/pdf-to-word",
  },
  {
    title: "Word to PDF",
    description: "Convert Word documents into PDF files",
    href: "/pdf/word-to-pdf",
  },
  {
    title: "Protect PDF",
    description: "Add password protection to your documents",
    href: "/pdf/protect",
  },
];

export default function PdfPage() {
  return (
    <AppLayout>

      <h1 className="text-5xl font-bold">
        PDF Tools
      </h1>

      <p className="text-slate-400 mt-3">
        Manage and convert your documents easily
      </p>


      <div className="grid md:grid-cols-3 gap-6 mt-10">

        {tools.map((tool) => (
          <Link
            key={tool.title}
            href={tool.href}
            className="
              bg-slate-900
              border
              border-slate-800
              rounded-2xl
              p-6
              hover:bg-slate-800
              transition
            "
          >

            <h2 className="text-xl font-bold">
              {tool.title}
            </h2>

            <p className="text-slate-400 mt-3">
              {tool.description}
            </p>

            <div
              className="
                mt-6
                inline-block
                bg-yellow-500
                text-slate-900
                px-4
                py-2
                rounded-lg
                font-semibold
              "
            >
              Open
            </div>

          </Link>
        ))}

      </div>

    </AppLayout>
  );
}