// PHOTOGRAPHICALLY PHOTO STORAGE
// Uses IndexedDB to save uploaded image files in the browser.

window.PhotoStore = (() => {

    const DATABASE_NAME = 'PhotographicallyDatabase';
    const STORE_NAME = 'photos';
    const DATABASE_VERSION = 1;

    function openDatabase() {

        return new Promise((resolve, reject) => {

            const request = indexedDB.open(
                DATABASE_NAME,
                DATABASE_VERSION
            );

            request.onupgradeneeded = event => {

                const database = event.target.result;

                if (!database.objectStoreNames.contains(STORE_NAME)) {

                    database.createObjectStore(STORE_NAME, {
                        keyPath: 'id'
                    });

                }

            };

            request.onsuccess = () => resolve(request.result);

            request.onerror = () => reject(request.error);

        });

    }


    async function add(post) {

        const database = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = database.transaction(
                STORE_NAME,
                'readwrite'
            );

            transaction.objectStore(STORE_NAME).add(post);

            transaction.oncomplete = () => {
                database.close();
                resolve(post);
            };

            transaction.onerror = () => {
                database.close();
                reject(transaction.error);
            };

        });

    }


    async function getAll() {

        const database = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = database.transaction(
                STORE_NAME,
                'readonly'
            );

            const request = transaction
                .objectStore(STORE_NAME)
                .getAll();

            request.onsuccess = () => {

                const posts = request.result.sort(
                    (a, b) => b.createdAt - a.createdAt
                );

                resolve(posts);

            };

            request.onerror = () => reject(request.error);

            transaction.oncomplete = () => database.close();

        });

    }


    async function remove(id) {

        const database = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = database.transaction(
                STORE_NAME,
                'readwrite'
            );

            transaction.objectStore(STORE_NAME).delete(id);

            transaction.oncomplete = () => {
                database.close();
                resolve();
            };

            transaction.onerror = () => {
                database.close();
                reject(transaction.error);
            };

        });

    }


    return {
        add,
        getAll,
        remove
    };

})();