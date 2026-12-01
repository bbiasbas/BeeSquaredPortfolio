import type { Metadata } from "next";
import { Archivo, Fragment_Mono, Source_Serif_4 } from "next/font/google";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

// Only data visuals use the mono face.
const fragmentMono = Fragment_Mono({
  variable: "--font-fragment-mono",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  title: "bee-squared",
  description: "Data-analytics projects by bee-squared.",
};

// Applies a stored theme before first paint. With nothing stored, CSS follows the OS.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${sourceSerif.variable} ${fragmentMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        {/* Temporary: Task 8 moves the toggle into the site header. */}
        <div className="flex justify-end px-6 pt-4">
          <ThemeToggle />
        </div>
        {children}
      </body>
    </html>
  );
}
