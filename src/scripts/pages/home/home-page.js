// src/scripts/pages/home/home-page.js
import { getAllStories } from '../../data/api';

export default class HomePage {
  async render() {
    return `
      <section class="container">
        <h1>Katalog Film Pengguna</h1>
        <div id="story-list" class="story-list"></div>
      </section>
    `;
  }

  async afterRender() {
    try {
      const response = await getAllStories();
      const stories = await response.json();
      const storyListContainer = document.querySelector('#story-list');

      if (stories && stories.listStory && stories.listStory.length > 0) {
        storyListContainer.innerHTML = stories.listStory.map(story => `
          <div class="story-card">
            <a href="#/stories/${story.id}">
              <img src="${story.photoUrl}" alt="Foto cerita dari ${story.name}" />
              <div class="story-info">
                <h3>${story.name}</h3>
                <p><strong>Deskripsi:</strong> ${story.description}</p>
                <p><strong>Tanggal:</strong> ${new Date(story.createdAt).toLocaleDateString()}</p>
                ${story.lat && story.lon ? `<p><strong>Lokasi:</strong> ${story.lat}, ${story.lon}</p>` : ''}
              </div>
            </a>
          </div>
        `).join('');
      } else {
        storyListContainer.innerHTML = '<p>Belum ada cerita yang tersedia saat ini.</p>';
      }
    } catch (error) {
      console.error('Gagal memuat cerita:', error);
      document.querySelector('#story-list').innerHTML = `<p>Gagal memuat daftar cerita. Silakan coba lagi nanti. Error: ${error.message}</p>`;
    }
  }
}