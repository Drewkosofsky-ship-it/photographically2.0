document.addEventListener('DOMContentLoaded', async () => {

    const createButton = document.getElementById('createPostBtn');
    const dialog = document.getElementById('createPostDialog');
    const form = document.getElementById('createPostForm');

    const cancelButton = document.getElementById('cancelPostBtn');

    const photoInput = document.getElementById('postPhoto');
    const captionInput = document.getElementById('caption');
    const categoryInput = document.getElementById('postCategory');

    const preview = document.getElementById('photoPreview');
    const feedback = document.getElementById('postFeedback');

    const feed = document.querySelector('.feed');

    let selectedImage = null;
    let previewURL = null;


    function escapeHTML(value) {

        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[char]));

    }


    function getProfile() {

        try {

            return JSON.parse(
                localStorage.getItem('photographicallyProfile')
            ) || {};

        } catch {

            return {};

        }

    }


    function createPostElement(post) {

        const article = document.createElement('article');

        article.className = 'post-card';

        const imageURL = URL.createObjectURL(post.image);

        article.innerHTML = `

            <div class="post-header">

                <div class="avatar"></div>

                <div class="post-user">

                    <h3>${escapeHTML(post.author)}</h3>

                    <p>${escapeHTML(post.location || 'Photographically community')}</p>

                </div>

                <span class="post-category">
                    ${escapeHTML(post.category)}
                </span>

            </div>

            <div class="post-image">

                <img
                    src="${imageURL}"
                    alt="${escapeHTML(post.caption)}"
                >

            </div>

            <div class="post-caption">

                <button class="save-button" type="button">
                    ♡
                </button>

                <p>${escapeHTML(post.caption)}</p>

            </div>

        `;

        return article;

    }


    async function loadPosts() {

        try {

            const posts = await PhotoStore.getAll();

            posts.forEach(post => {

                feed.prepend(createPostElement(post));

            });

        } catch (error) {

            console.error('Could not load photographs:', error);

        }

    }


    createButton?.addEventListener('click', () => {

        feedback.textContent = '';

        dialog.showModal();

    });


    cancelButton?.addEventListener('click', () => {

        dialog.close();

    });


    photoInput.addEventListener('change', () => {

        const file = photoInput.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {

            feedback.textContent = 'Please choose an image file.';

            photoInput.value = '';

            return;

        }

        if (file.size > 10 * 1024 * 1024) {

            feedback.textContent = 'Please choose an image smaller than 10 MB.';

            photoInput.value = '';

            return;

        }

        selectedImage = file;

        if (previewURL) {

            URL.revokeObjectURL(previewURL);

        }

        previewURL = URL.createObjectURL(file);

        preview.innerHTML = `
            <img src="${previewURL}" alt="Photograph preview">
        `;

        feedback.textContent = '';

    });


    form.addEventListener('submit', async event => {

        event.preventDefault();

        if (!selectedImage) {

            feedback.textContent = 'Please choose a photograph first.';

            return;

        }

        const profile = getProfile();

        const post = {

            id: crypto.randomUUID(),

            author: profile.name || 'Photographer',

            location: profile.location || '',

            caption: captionInput.value.trim(),

            category: categoryInput.value,

            image: selectedImage,

            createdAt: Date.now()

        };

        const publishButton =
            document.getElementById('publishPostBtn');

        publishButton.disabled = true;

        publishButton.textContent = 'Publishing...';

        try {

            await PhotoStore.add(post);

            feed.prepend(createPostElement(post));

            form.reset();

            selectedImage = null;

            preview.innerHTML =
                '<span>Your photograph preview will appear here.</span>';

            dialog.close();

        } catch (error) {

            console.error(error);

            feedback.textContent =
                'Something went wrong saving your photograph. Please try again.';

        } finally {

            publishButton.disabled = false;

            publishButton.textContent = 'Publish photograph';

        }

    });


    document.addEventListener('click', event => {

        const button = event.target.closest('.save-button');

        if (!button) return;

        button.classList.toggle('saved');

        button.textContent =
            button.classList.contains('saved') ? '♥' : '♡';

    });


    document.querySelectorAll('.book-button').forEach((button, index) => {

        const names = [
            'Alex Morgan',
            'Jordan Lee',
            'Taylor Reed'
        ];

        button.addEventListener('click', () => {

            location.href =
                `photogrpaher.html?name=${encodeURIComponent(names[index] || names[0])}`;

        });

    });


    await loadPosts();

});