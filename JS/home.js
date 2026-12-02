document.addEventListener('DOMContentLoaded', () => {

    const createButton = document.getElementById('createPostBtn');

    const dialog = document.getElementById('createPostDialog');

    const cancel = document.getElementById('cancelPostBtn');

    const form = dialog?.querySelector('form');

    const captionInput = document.getElementById('caption');

    const feed = document.querySelector('.feed');

    const readPosts = () => {

        try {
            return JSON.parse(localStorage.getItem('photographicallyPosts')) || [];
        } catch {
            return [];
        }

    };

    const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

    function createPostElement(post) {

        const article = document.createElement('article');

        article.className = 'post-card';

        article.innerHTML = `
            <div class="post-header">

                <div class="avatar"></div>

                <div class="post-user">
                    <h3>${escapeHTML(post.author || 'Your Profile')}</h3>
                    <p>${escapeHTML(post.location || 'Your location')}</p>
                </div>

                <button class="more-button" type="button" aria-label="More options">
                    ⋯
                </button>

            </div>

            <div class="post-image"></div>

            <div class="post-caption">

                <button class="save-button" type="button" aria-label="Save post">
                    ♡
                </button>

                <p>${escapeHTML(post.caption)}</p>

            </div>
        `;

        return article;

    }

    readPosts().slice().reverse().forEach(post => {
        feed?.prepend(createPostElement(post));
    });

    createButton?.addEventListener('click', () => {
        dialog?.showModal();
    });

    cancel?.addEventListener('click', () => {
        dialog?.close();
    });

    form?.addEventListener('submit', event => {

        event.preventDefault();

        const caption = captionInput.value.trim();

        if (!caption) {
            captionInput.focus();
            return;
        }

        const posts = readPosts();

        const post = {
            id: Date.now(),
            author: 'Your Profile',
            location: 'Your location',
            caption: caption,
            createdAt: new Date().toISOString()
        };

        posts.push(post);

        localStorage.setItem(
            'photographicallyPosts',
            JSON.stringify(posts)
        );

        feed?.prepend(createPostElement(post));

        captionInput.value = '';

        dialog.close();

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

});