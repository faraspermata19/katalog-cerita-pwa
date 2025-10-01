// src/service-worker.js

// --- Muat Helper untuk Service Worker (WAJIB) ---
importScripts('./scripts/utils/sw-assets-helper.js'); 

const CACHE_NAME = 'story-catalog-v1';
const urlsToCache = [
// ... (Bagian ini tidak berubah)
];

// ... (Bagian install dan activate tidak berubah)

// --- Caching Strategi (Kriteria 3: Advance) ---

self.addEventListener('fetch', (event) => {
    const storiesApiUrl = 'https://story-api.dicoding.dev/v1/stories';
    const requestUrl = new URL(event.request.url);

    // *****************************************************************
    // PERBAIKAN: Hanya cache permintaan GET
    // *****************************************************************
    const isApiRequest = requestUrl.href.includes(storiesApiUrl);
    const isGetMethod = event.request.method === 'GET';

    if (isApiRequest && isGetMethod) {
        // Strategi: Stale-While-Revalidate untuk data dinamis
        event.respondWith(
            caches.open(CACHE_NAME).then(async (cache) => {
                const cachedResponse = await cache.match(event.request);
                const fetchPromise = fetch(event.request).then((networkResponse) => {
                    // Caching hanya dilakukan untuk respons yang sukses (status 200)
                    if (networkResponse.ok) {
                        cache.put(event.request, networkResponse.clone());
                    }
                    return networkResponse;
                }).catch(() => {
                    // Jika network gagal, kembalikan response yang di-cache
                    return cachedResponse; 
                });

                return cachedResponse || fetchPromise;
            }),
        );
    } else {
        // Strategi: Cache First untuk aset statis dan permintaan non-GET yang diabaikan
        event.respondWith(
            caches.match(event.request).then((response) => response || fetch(event.request)),
        );
    }
});

// ... (Bagian push notification logic tidak berubah)

// --- Background Sync Logic (Kriteria 4: Advance) ---

async function syncNewStories() {
    console.log('Starting sync for new stories...');
    
    // Asumsi: idbHelper dan addNewStory tersedia melalui importScripts
    const storiesToSync = await idbHelper.getAllStories();
    
    for (const story of storiesToSync) {
        try {
            // Perbaikan: Pastikan addNewStory dipanggil dengan data story yang benar
            const response = await addNewStory(story); 
            const responseJson = await response.json();
            
            if (!responseJson.error) {
                console.log(`Story ${story.id} synced successfully.`);
                await idbHelper.deleteStory(story.id);
            } else {
                // Jika API merespons dengan error (misal, validasi token gagal)
                console.error(`Sync failed for story ${story.id}: ${responseJson.message}`);
                // Jika error bukan karena jaringan, kita hentikan coba lagi
                // Tapi untuk amannya, tetap throw agar dicoba lagi
                throw new Error(responseJson.message); 
            }
        } catch (error) {
            // Tangani error jaringan. Throw error untuk Background Sync agar dicoba lagi
            console.error(`Network or API error during sync for ${story.id}:`, error);
            throw error; 
        }
    }
}

self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-new-story') {
        console.log('Service Worker: Background Syncing new stories...');
        // Panggil fungsi sync
        event.waitUntil(syncNewStories()); 
    }
});