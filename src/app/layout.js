import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "E-Shop | Premium E-Commerce",
  description: "A complete premium E-Commerce application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="container py-5">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
