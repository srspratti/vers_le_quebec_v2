/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // image Docker mince pour le déploiement (voir DEPLOY_GUIDE)
  experimental: { serverActions: { bodySizeLimit: '25mb' } },
};
export default nextConfig;
