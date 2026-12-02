document.addEventListener("DOMContentLoaded", function () {

    const createPostBtn = document.getElementById("createPostBtn");
    const createPostDialog = document.getElementById("createPostDialog");

    const cancelPostBtn = document.getElementById("cancelPostBtn");
    const publishPostBtn = document.getElementById("publishPostBtn");

    const captionInput = document.getElementById("caption");


    // Open the Create Post dialog

    createPostBtn.addEventListener("click", function () {
        createPostDialog.showModal();
    });


    // Close the dialog

    cancelPostBtn.addEventListener("click", function () {
        createPostDialog.close();
    });


    // Publish the post

    publishPostBtn.addEventListener("click", function (event) {

        const caption = captionInput.value.trim();

        if (!caption) {
            event.preventDefault();
            captionInput.focus();
            return;
        }

        const feed = document.querySelector(".feed");

        const newPost = document.createElement("article");

        newPost.classList.add("post-card");

        newPost.innerHTML = `
            <div class="post-header">

                <div class="avatar"></div>

                <div class="post-user">
                    <h3>Your Profile</h3>
                    <p>Your location</p>
                </div>

            </div>

            <div class="post-image"></div>

            <div class="post-caption">
                <p>${escapeHTML(caption)}</p>
            </div>
        `;

        feed.prepend(newPost);

        captionInput.value = "";

    });


    // Save a post

    document.addEventListener("click", function (event) {

        const saveButton = event.target.closest(".save-button");

        if (!saveButton) {
            return;
        }

        saveButton.classList.toggle("saved");

        saveButton.textContent =
            saveButton.classList.contains("saved") ? "♥" : "♡";

    });


    // Prevent user-entered text from being interpreted as HTML

    function escapeHTML(text) {

        const element = document.createElement("div");

        element.textContent = text;

        return element.innerHTML;

    }

});