import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Daylight — Personal Planner",
  description:
    "Habits, goals, savings, workouts and India trips. One day at a time.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
