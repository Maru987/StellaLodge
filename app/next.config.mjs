export default {
  outputFileTracingRoot: process.cwd(),
  devIndicators: false,
  // Une seule adresse publique, les anciennes y renvoient.
  redirects: async () =>
    ["www.stellalodgetahiti.com", "stella-lodge-tahiti.vercel.app"].map(
      (value) => ({
        source: "/:chemin*",
        has: [{ type: "host", value }],
        destination: "https://stellalodgetahiti.com/:chemin*",
        permanent: true,
      }),
    ),
};
