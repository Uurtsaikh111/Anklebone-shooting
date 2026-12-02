import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Шагайн харвааны нэгдсэн систем",
  description: "Монголын уламжлалт шагайн харвааны нэгдсэн мэдээллийн систем",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="mn"><body>{children}</body></html>;
}
