// src/scripts/pages/story-detail/story-detail-page.js
import L from 'leaflet';
import 'leaflet-extra-markers';
import { getAllStories } from '../../data/api';
import { parseActivePathname } from '../../routes/url-parser';

export default class StoryDetailPage {
  #story = null;

  async render() {
    // API Story Dicoding tidak memiliki endpoint detail, jadi kita ambil semua cerita
    // dan cari yang sesuai.
    const urlParams = parseActivePathname();
    const storiesResponse = await getAllStories();
    const stories = await storiesResponse.json();
    this.#story = stories.listStory.find(story => story.id === urlParams.id);
    
    if (!this.#story) {
        return '<div class="container">Cerita tidak ditemukan.</div>';
    }

    return `
      <section class="container story-detail-page">
        <img class="story-photo" src="${this.#story.photoUrl}" alt="Foto cerita dari ${this.#story.name}" />
        <div class="story-info">
          <h1>${this.#story.name}</h1>
          <p><strong>Deskripsi:</strong> ${this.#story.description}</p>
          <p><strong>Tanggal:</strong> ${new Date(this.#story.createdAt).toLocaleDateString()}</p>
          ${this.#story.lat && this.#story.lon ? `
            <div class="story-map-section">
              <h2>Lokasi Cerita</h2>
              <div id="map-container"></div>
            </div>
          ` : '<p>Tidak ada data lokasi untuk cerita ini.</p>'}
        </div>
      </section>
    `;
  }

  async afterRender() {
    if (!this.#story || !this.#story.lat || !this.#story.lon) return;

    const map = L.map('map-container').setView([this.#story.lat, this.#story.lon], 13);
    
    const openStreetMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    
    const cartoDbVoyager = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/attributions">CartoDB</a>'
    });

    const baseMaps = {
        "OpenStreetMap": openStreetMap,
        "CartoDB Voyager": cartoDbVoyager,
    };
    L.control.layers(baseMaps).addTo(map);
    openStreetMap.addTo(map);

    const redIcon = L.ExtraMarkers.icon({
        icon: 'fa-star',
        markerColor: 'red',
        shape: 'circle',
        prefix: 'fa'
    });

    L.marker([this.#story.lat, this.#story.lon], { icon: redIcon })
      .addTo(map)
      .bindPopup(this.#story.name);
  }
}