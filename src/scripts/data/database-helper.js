// src/scripts/data/database-helper.js
import { openDB } from 'idb';

const DB_NAME = 'story-db';
const DB_VERSION = 1;
const STORE_NAME = 'stories'; // Untuk menyimpan cerita offline/favorit

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(database) {
    // Buat object store jika belum ada
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      database.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
    }
  },
});

export const idbHelper = {
  async getAllStories() {
    return (await dbPromise).getAll(STORE_NAME);
  },

  async putStory(story) {
    return (await dbPromise).put(STORE_NAME, story);
  },

  async deleteStory(id) {
    return (await dbPromise).delete(STORE_NAME, id);
  },
};