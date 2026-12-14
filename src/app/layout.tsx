import "@/styles/styles.scss";
import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import RegisterServiceWorker from "@/components/RegisterServiceWorker";

export const metadata: Metadata = {
  title: "Paired | Card Matching Game for Kids",
  description: "Paired | Card Matching Game for Kids",
  manifest: "/manifest.json",
  icons: { icon: "/favicon.png", apple: "/logo192.png" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Mali&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="app">
          <Header />
          <main className="main-content">{children}</main>
        </div>
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
