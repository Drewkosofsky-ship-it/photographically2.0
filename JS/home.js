
// PHOTOGRAPHICALLY HOME PAGE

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

    const { data: authData } = await supabaseClient.auth.getUser();
    const currentUser = authData?.user || null;


    // Creates a post card for the photography feed.
    function createPostElement(post) {

    const article = document.createElement('article');

    article.className = 'post-card';

    article.innerHTML = `
        <div class="post-header">
            <div class="avatar"></div>

            <div class="post-user">
                <h3 class="post-author"></h3>
                <p class="post-location"></p>
            </div>

           <span class="post-category"></span>

<div class="post-options" hidden>
    <button
        class="post-more-button"
        type="button"
        aria-label="Post options"
        aria-expanded="false">
        ⋯
    </button>

    <div class="post-dropdown" hidden>
        <button class="delete-post-button" type="button">
            Delete post
        </button>
    </div>
</div>
        </div>

        <div class="post-image">
            <img class="feed-photo" alt="">
        </div>

        <div class="post-caption">
            <button class="save-button" type="button">♡</button>
            <p class="post-text"></p>
        </div>
    `;

    article.querySelector('.post-author').textContent =
        post.author || 'Photographer';

    article.querySelector('.post-location').textContent =
        post.location || '';

    article.querySelector('.post-category').textContent =
        post.category || 'Photography';
const avatar = article.querySelector('.avatar');

if (post.avatarUrl) {
    const avatarImage = document.createElement('img');

    avatarImage.alt = '';

    avatarImage.addEventListener('load', () => {
        avatar.replaceChildren(avatarImage);
        avatar.classList.add('has-photo');
    }, { once: true });

    avatarImage.addEventListener('error', () => {
        avatarImage.remove();
        avatar.classList.remove('has-photo');
    }, { once: true });

    avatarImage.src = post.avatarUrl;
}
    const image = article.querySelector('.feed-photo');

    image.src = post.imageUrl;
    image.alt = post.caption || 'Shared photograph';

    article.querySelector('.post-text').textContent =
        post.caption || '';
// Only show post options to the owner.
if (currentUser && currentUser.id === post.userId) {

    const options = article.querySelector('.post-options');
    const moreButton = article.querySelector('.post-more-button');
    const dropdown = article.querySelector('.post-dropdown');
    const deleteButton = article.querySelector('.delete-post-button');

    options.hidden = false;

    moreButton.addEventListener('click', () => {
        dropdown.hidden = !dropdown.hidden;

        moreButton.setAttribute(
            'aria-expanded',
            String(!dropdown.hidden)
        );
    });

    deleteButton.addEventListener('click', async () => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this post? This cannot be undone.'
        );

        if (!confirmed) return;

        deleteButton.disabled = true;
        deleteButton.textContent = 'Deleting...';

        try {

            await PhotoStore.remove(post.id);

            article.remove();

        } catch (error) {

            console.error('Could not delete post:', error);

            alert(error.message || 'Unable to delete post.');

            deleteButton.disabled = false;
            deleteButton.textContent = 'Delete post';

        }

    });

}
    return article;
}


    // Loads posts saved in Supabase.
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


    // Opens the Create Post dialog.
    createButton?.addEventListener('click', () => {

        feedback.textContent = '';

        dialog.showModal();

    });


    // Closes the Create Post dialog.
    cancelButton?.addEventListener('click', () => {

        dialog.close();

    });


    // Handles photograph selection and preview.
    photoInput.addEventListener('change', () => {

        const file = photoInput.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {

            feedback.textContent = 'Please choose an image file.';

            photoInput.value = '';

            return;

        }

        if (file.size > 10 * 1024 * 1024) {

            feedback.textContent =
                'Please choose an image smaller than 10 MB.';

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


    // Publishes a photograph to Supabase.
    form.addEventListener('submit', async event => {

        event.preventDefault();

        if (!selectedImage) {

            feedback.textContent =
                'Please choose a photograph first.';

            return;

        }

        const post = {

            id: crypto.randomUUID(),

            caption: captionInput.value.trim(),

            category: categoryInput.value,

            image: selectedImage

        };

        const publishButton =
            document.getElementById('publishPostBtn');

        publishButton.disabled = true;
        publishButton.textContent = 'Publishing...';

        feedback.textContent = '';

        try {

            // Upload the image and save its details.
            await PhotoStore.add(post);

            // Reload posts from Supabase to get the public image URL.
            const savedPosts = await PhotoStore.getAll();

            const savedPost = savedPosts.find(
                item => item.id === post.id
            );

            if (savedPost) {
                feed.prepend(createPostElement(savedPost));
            }

            form.reset();

            selectedImage = null;

            if (previewURL) {
                URL.revokeObjectURL(previewURL);
                previewURL = null;
            }

            preview.innerHTML =
                '<span>Your photograph preview will appear here.</span>';

            dialog.close();

        } catch (error) {

            console.error('Could not publish photograph:', error);

            feedback.textContent =
                error.message ||
                'Something went wrong. Please try again.';

        } finally {

            publishButton.disabled = false;
            publishButton.textContent = 'Publish photograph';

        }

    });


    // Handles the save button on posts.
    document.addEventListener('click', event => {

        const button = event.target.closest('.save-button');

        if (!button) return;

        button.classList.toggle('saved');

        button.textContent =
            button.classList.contains('saved') ? '♥' : '♡';

    });


    // Handles the sample photographer booking buttons.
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


    // Load existing posts when the home page opens.
    await loadPosts();

});
