/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { webpack }) => {
    config.plugins.push(
      new webpack.DefinePlugin({
        'import.meta.env': JSON.stringify({
          VITE_API_URL: process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || ""
        })
      })
    );
    return config;
  }
};

export default nextConfig;
