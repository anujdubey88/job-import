import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Job Importer Dashboard",
  description: "Live monitoring of job import processes and history.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 dark:bg-slate-900">{children}</body>
    </html>
  );
}
