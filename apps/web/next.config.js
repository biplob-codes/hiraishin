/** @type {import('next').NextConfig} */
const nextConfig = {
    transpilePackages: ["@repo/ui"], serverExternalPackages: ["better-auth"],

};

export default nextConfig;
