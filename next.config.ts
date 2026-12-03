import type { NextConfig } from "next";

// Dominio de CloudFront que sirve las imágenes del bucket S3 privado
// (sin protocolo, p. ej. d1234abcdef.cloudfront.net).
const cloudfrontDomain =
  process.env.NEXT_PUBLIC_CLOUDFRONT_DOMAIN?.trim().replace(
    /^https?:\/\//i,
    "",
  ).replace(/\/+$/, "") ?? "";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // Fotos de productos del marketplace (Pexels).
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/**",
      },
      // Portadas subidas desde el panel (iban directo a S3; ahora se
      // sirven por CloudFront, pero se conserva el patrón por compatibilidad).
      {
        protocol: "https",
        hostname: "*.amazonaws.com",
        pathname: "/**",
      },
      // CloudFront: entrega de las imágenes del bucket privado.
      ...(cloudfrontDomain
        ? [
            {
              protocol: "https" as const,
              hostname: cloudfrontDomain,
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
