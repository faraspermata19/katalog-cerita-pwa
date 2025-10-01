// src/scripts/index.js
// CSS imports
import '../styles/styles.css';
import 'leaflet/dist/leaflet.css';
import 'leaflet-extra-markers/dist/css/leaflet.extra-markers.min.css'; // CSS marker kustom

import App from './pages/app';

// Fungsi baru: Mendaftarkan Service Worker
async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker tidak didukung di browser ini.');
    return;
  }

  try {
    // Daftarkan Service Worker
    await navigator.serviceWorker.register('./service-worker.js');
    console.log('Service Worker berhasil didaftarkan.');
  } catch (error) {
    console.log('Gagal mendaftarkan Service Worker:', error);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  // Panggil fungsi pendaftaran Service Worker sebelum inisiasi aplikasi
  await registerServiceWorker(); 
  
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });
  await app.renderPage();

  window.addEventListener('hashchange', async () => {
    await app.renderPage();
  });
});