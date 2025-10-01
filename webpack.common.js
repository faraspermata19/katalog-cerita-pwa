// webpack.common.js
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: {
    app: path.resolve(__dirname, 'src/scripts/index.js'),
  },
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
  },
  module: {
    rules: [
      {
        test: /\.(png|jpe?g|gif|svg)$/i, // Menambahkan svg ke dalam regex
        type: 'asset/resource',
        generator: {
          filename: 'images/[name][ext]', // Menyimpan gambar di folder images
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src/index.html'),
    }),
    new CopyWebpackPlugin({
      patterns: [
        // 1. Menyalin folder public (images, favicon)
        {
          from: path.resolve(__dirname, 'src/public/'),
          to: path.resolve(__dirname, 'dist/'),
        },
        // 2. WAJIB: Menyalin service-worker.js ke root folder dist
        {
          from: path.resolve(__dirname, 'src/service-worker.js'),
          to: path.resolve(__dirname, 'dist/service-worker.js'),
        },
        // 3. WAJIB: Menyalin file helper untuk Service Worker
        {
          from: path.resolve(__dirname, 'src/scripts/utils/sw-assets-helper.js'),
          to: path.resolve(__dirname, 'dist/scripts/utils/sw-assets-helper.js'),
        },
      ],
    }),
  ],
};