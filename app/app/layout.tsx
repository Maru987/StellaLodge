import "./globals.css";
export const metadata = {
  metadataBase: new URL("https://stellalodgetahiti.com"),
  alternates: { canonical: "/" },
  title: "Stella Lodge, une maison au calme à Papeete",
  description:
    "Une maison avec jardin et terrasse à Papeete, Tahiti. Demandez votre séjour en direct.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
