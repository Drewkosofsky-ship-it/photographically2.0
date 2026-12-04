document.addEventListener('DOMContentLoaded', async function () {

    const categoryButtons =
        document.querySelectorAll('.category');

    const searchInput =
        document.getElementById('discoverSearch');

    const searchButton =
        document.getElementById('searchButton');

    const grid =
        document.querySelector('.discover-grid');

    const noResults =
        document.getElementById('noResults');

    let selectedCategory = 'all';


    function filterCards() {

        const searchText =
            searchInput.value.toLowerCase().trim();

        const cards =
            document.querySelectorAll('.discover-card');

        let visibleCards = 0;

        cards.forEach(card => {

            const category = card.dataset.category;

            const searchableText =
                card.textContent.toLowerCase();

            const matchesCategory =
                selectedCategory === 'all' ||
                category === selectedCategory;

            const matchesSearch =
                searchableText.includes(searchText);

            card.style.display =
                matchesCategory && matchesSearch ? 'block' : 'none';

            if (matchesCategory && matchesSearch) {
                visibleCards++;
            }

        });

        noResults.hidden = visibleCards !== 0;

    }


    // CATEGORY FILTERS

    categoryButtons.forEach(button => {

        button.addEventListener('click', () => {

            categoryButtons.forEach(item => {
                item.classList.remove('active');
            });

            button.classList.add('active');

            selectedCategory = button.dataset.category;

            filterCards();

        });

    });


    searchButton.addEventListener('click', filterCards);

    searchInput.addEventListener('input', filterCards);


    // PHOTOGRAPHER PROFILE LINKS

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


    // LOAD COMMUNITY PHOTOGRAPHS

    
// LOAD COMMUNITY PHOTOGRAPHS

try {

    const posts = await PhotoStore.getAll();

    posts.forEach(post => {

        const card = document.createElement('article');

        card.className = 'discover-card community-photo-card';

        card.dataset.category = post.category.toLowerCase();

        // Create the uploaded image
        const image = document.createElement('img');

        image.src = post.imageUrl;

        image.alt = post.caption || 'Community photograph';

        image.className = 'discover-uploaded-image';

        image.loading = 'lazy';

        // Create the information section
        const info = document.createElement('div');

        info.className = 'discover-card-info';

        const title = document.createElement('h4');

        title.textContent = post.caption || 'Untitled photograph';

        const author = document.createElement('p');

        author.textContent =
            `${post.author} · ${post.category}`;

        info.append(title, author);

        card.append(image, info);

        // Add the photo to Discover
        grid.prepend(card);

    });

} catch (error) {

    console.error(
        'Could not load Discover photographs:',
        error
    );

}
 filterCards();

});