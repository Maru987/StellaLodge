export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://stellalodgetahiti.com/sitemap.xml",
  };
}
