document.addEventListener('DOMContentLoaded', function () {

    const categoryButtons =
        document.querySelectorAll('.category');

    const searchInput =
        document.getElementById('discoverSearch');

    const searchButton =
        document.getElementById('searchButton');

    const cards =
        document.querySelectorAll('.discover-card');

    const noResults =
        document.getElementById('noResults');

    let selectedCategory = 'all';

    function filterCards() {

        const searchText =
            searchInput.value.toLowerCase().trim();

        let visibleCards = 0;

        cards.forEach(function (card) {

            const category =
                card.dataset.category;

            const searchableText =
                card.textContent.toLowerCase();

            const matchesCategory =
                selectedCategory === 'all' ||
                category === selectedCategory;

            const matchesSearch =
                searchableText.includes(searchText);

            if (matchesCategory && matchesSearch) {

                card.style.display = 'block';

                visibleCards++;

            } else {

                card.style.display = 'none';

            }

        });

        noResults.hidden = visibleCards !== 0;

    }


    // CATEGORY BUTTONS

    categoryButtons.forEach(function (button) {

        button.addEventListener('click', function () {

            categoryButtons.forEach(function (item) {
                item.classList.remove('active');
            });

            this.classList.add('active');

            selectedCategory =
                this.dataset.category;

            filterCards();

        });

    });


    // SEARCH BUTTON

    searchButton.addEventListener('click', filterCards);


    // SEARCH WHILE TYPING

    searchInput.addEventListener('input', filterCards);


    // OPEN PHOTOGRAPHER PROFILES

    cards.forEach(function (card, index) {

        card.addEventListener('click', function () {

            const names = [
                'Alex Morgan',
                'Jordan Lee',
                'Taylor Reed'
            ];

            const photographer = names[index % names.length];

            window.location.href =
                'photogrpaher.html?name=' + encodeURIComponent(photographer);

        });

    });


    // CREATE POST BUTTON

    document.querySelectorAll('.create-post').forEach(function (button) {

        button.addEventListener('click', function () {

            window.location.href = 'index.html';

        });

    });

});