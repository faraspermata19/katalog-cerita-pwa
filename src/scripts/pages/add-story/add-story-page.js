// src/scripts/pages/add-story/add-story-page.js
import L from 'leaflet';
import 'leaflet-extra-markers';
import { addNewStory } from '../../data/api';
import { idbHelper } from '../../data/database-helper'; // WAJIB: Import IndexedDB Helper

export default class AddStoryPage {
  async render() {
    return `
      <section class="container">
        <h1>Tambahkan Cerita Baru</h1>
        <form id="add-story-form">
          <div class="form-group">
            <label for="description">Deskripsi</label>
            <textarea id="description" name="description" required></textarea>
          </div>
          <div class="form-group">
            <label for="photo">Foto</label>
            <input type="file" id="photo" name="photo" accept="image/*" required>
          </div>
          <div class="form-group">
            <label>Lokasi Cerita (Opsional)</label>
            <div id="map-form-container"></div>
            <input type="hidden" id="latitude" name="lat">
            <input type="hidden" id="longitude" name="lon">
          </div>
          <button type="submit">Tambah Cerita</button>
        </form>
      </section>
    `;
  }

  async afterRender() {
    // Inisialisasi peta dan marker kustom (sama seperti sebelumnya)
    const map = L.map('map-form-container').setView([-6.200000, 106.816666], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

    let marker;
    const redIcon = L.ExtraMarkers.icon({
        icon: 'fa-star',
        markerColor: 'red',
        shape: 'circle',
        prefix: 'fa'
    });

    map.on('click', (e) => {
      if (marker) map.removeLayer(marker);
      marker = L.marker(e.latlng, { icon: redIcon }).addTo(map);
      document.getElementById('latitude').value = e.latlng.lat;
      document.getElementById('longitude').value = e.latlng.lng;
      alert(`Lokasi dipilih: ${e.latlng.lat}, ${e.latlng.lng}`);
    });

    const form = document.querySelector('#add-story-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const description = form.querySelector('#description').value;
      const photo = form.querySelector('#photo').files[0];
      const lat = form.querySelector('#latitude').value;
      const lon = form.querySelector('#longitude').value;
      
      const loginResult = JSON.parse(localStorage.getItem('loginResult'));
      if (!loginResult || !loginResult.token) {
        alert('Anda harus login terlebih dahulu.');
        return;
      }

      // Gabungkan data untuk pengiriman/penyimpanan
      const storyData = { description, photo, lat, lon };
      
      try {
        // 1. Coba kirim data online (Fetch API)
        const response = await addNewStory(storyData);
        const responseJson = await response.json();

        if (!responseJson.error) {
          alert('Cerita berhasil ditambahkan secara online!');
          window.location.hash = '#/';
        } else {
          alert(`Gagal menambahkan cerita: ${responseJson.message}`);
        }
      } catch (error) {
        // 2. Tangani kegagalan (Diasumsikan perangkat offline / masalah jaringan)
        console.error('Pengiriman gagal, mencoba menyimpan untuk sinkronisasi:', error);

        // Tambahkan metadata untuk sync:
        const storyToSync = {
            id: `story-${new Date().getTime()}`, // ID unik untuk IndexedDB
            ...storyData,
            createdAt: new Date().toISOString(),
        };

        // Simpan ke IndexedDB
        await idbHelper.putStory(storyToSync);

        // Daftarkan event sync di Service Worker
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('sync-new-story');

        alert('Anda sedang offline. Cerita disimpan lokal dan akan disinkronkan saat online!');
        window.location.hash = '#/';
      }
    });
  }
}