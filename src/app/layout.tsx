import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cron Expression Builder - Visual Cron Generator & Validator",
  description: "Build, validate, and understand cron expressions with a visual builder. Export to GitHub Actions, AWS EventBridge, and more. Better than crontab.guru.",
  keywords: ["cron", "cron expression", "cron builder", "cron generator", "crontab", "scheduler", "GitHub Actions"],
  openGraph: {
    title: "Cron Expression Builder",
    description: "Visual cron expression builder with multiple export formats",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cron Expression Builder",
    description: "Visual cron expression builder with multiple export formats",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
