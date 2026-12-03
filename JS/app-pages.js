
// PHOTOGRAPHICALLY APP PAGES

document.addEventListener('DOMContentLoaded', () => {

    const page = document.body.dataset.page;

    const read = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const write = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));

    const initials = name =>
        String(name || 'YK')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0] || '')
            .join('')
            .toUpperCase();

    const formatDate = value =>
        new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

    if (page === 'messages') initMessages();
    if (page === 'profile') initProfile();
    if (page === 'bookings') initBookings();
    if (page === 'photographer') initPhotographer();
    if (page === 'contact') initContact();


    // MESSAGES

    function initMessages() {

        const people = [
            {
                id: 'alex',
                name: 'Alex Morgan',
                meta: 'Photographer · New York',
                preview: 'Thanks! I can send over a few ideas.',
                initials: 'AM',
                avatar: 'avatar-a',
                messages: [
                    {
                        from: 'them',
                        text: 'Hi! Thanks for reaching out. What kind of session are you thinking about?'
                    },
                    {
                        from: 'me',
                        text: 'I am interested in setting up a portrait session. I love natural light and outdoor locations.'
                    },
                    {
                        from: 'them',
                        text: 'Thanks! I can send over a few ideas.'
                    }
                ]
            },
            {
                id: 'jordan',
                name: 'Jordan Lee',
                meta: 'Portrait photographer · Chicago',
                preview: 'That location would work perfectly.',
                initials: 'JL',
                avatar: 'avatar-b',
                messages: [
                    {
                        from: 'them',
                        text: 'That location would work perfectly.'
                    }
                ]
            },
            {
                id: 'taylor',
                name: 'Taylor Reed',
                meta: 'Event photographer · Indianapolis',
                preview: 'Let me check my availability.',
                initials: 'TR',
                avatar: 'avatar-c',
                messages: [
                    {
                        from: 'me',
                        text: 'Are you available for an event next month?'
                    },
                    {
                        from: 'them',
                        text: 'Let me check my availability.'
                    }
                ]
            }
        ];

        const requestedName = new URLSearchParams(location.search).get('to');

        let selected = ({
            'Alex Morgan': 'alex',
            'Jordan Lee': 'jordan',
            'Taylor Reed': 'taylor'
        })[requestedName] || 'alex';

        const stored = read('photographicallyChats', {});

        people.forEach(person => {
            if (stored[person.id]) {
                person.messages = stored[person.id];
            }
        });

        const list = document.getElementById('conversationList');
        const chat = document.getElementById('chatMessages');
        const search = document.getElementById('conversationSearch');

        function renderList() {

            const term = search.value.toLowerCase();

            const matches = people.filter(person =>
                `${person.name} ${person.meta}`.toLowerCase().includes(term)
            );

            list.innerHTML = matches.map(person => `
                <button class="conversation-item ${person.id === selected ? 'active' : ''}"
                        data-person="${person.id}">

                    <span class="avatar ${person.avatar}">
                        ${person.initials}
                    </span>

                    <span class="conversation-copy">
                        <strong>${safe(person.name)}</strong>
                        <span>${safe(person.messages.at(-1)?.text || person.preview)}</span>
                    </span>

                </button>
            `).join('') || '<p class="muted-text">No conversations found.</p>';

            document.getElementById('conversationCount').textContent = people.length;
        }

        function renderChat() {

            const person = people.find(person => person.id === selected);

            document.getElementById('chatName').textContent = person.name;
            document.getElementById('chatStatus').textContent = person.meta;

            document.querySelector('.chat-header .avatar').textContent = person.initials;

            document.querySelector('.chat-header .avatar').className =
                `avatar ${person.avatar}`;

            document.querySelector('.chat-header .text-link').href =
                `photogrpaher.html?name=${encodeURIComponent(person.name)}`;

            chat.innerHTML = person.messages.map(message => `
                <div class="message-bubble ${message.from === 'me' ? 'mine' : ''}">
                    ${safe(message.text)}
                    <time>${safe(message.time || '')}</time>
                </div>
            `).join('');

            chat.scrollTop = chat.scrollHeight;

            renderList();
        }

        list.addEventListener('click', event => {

            const button = event.target.closest('[data-person]');

            if (!button) return;

            selected = button.dataset.person;

            renderChat();

        });

        search.addEventListener('input', renderList);

        document.getElementById('messageForm').addEventListener('submit', event => {

            event.preventDefault();

            const input = document.getElementById('messageInput');
            const text = input.value.trim();

            if (!text) return;

            const person = people.find(person => person.id === selected);

            person.messages.push({
                from: 'me',
                text: text,
                time: new Date().toLocaleTimeString([], {
                    hour: 'numeric',
                    minute: '2-digit'
                })
            });

            const all = read('photographicallyChats', {});

            all[selected] = person.messages;

            write('photographicallyChats', all);

            input.value = '';

            renderChat();

        });

        renderChat();

    }


    // PROFILE

    async function initProfile() {

        // Check the logged-in user
        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError || !user) {
            window.location.href = 'auth.html';
            return;
        }

        const defaults = {
            name: 'Your Name',
            location: '',
            bio: ''
        };

        // Load the user's profile from Supabase
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) {
            console.error('Could not load profile:', error);
            alert('Could not load your profile: ' + error.message);
            return;
        }

        const profile = {
            ...defaults,
            name: data.display_name || defaults.name,
            location: data.location || '',
            bio: data.bio || ''
        };

        const dialog = document.getElementById('profileDialog');

        function show() {

            document.getElementById('profileName').textContent =
                profile.name;

            document.getElementById('profileLocation').textContent =
                profile.location || 'Location not added';

            document.getElementById('profileBio').textContent =
                profile.bio || 'No bio added yet.';

            document.getElementById('aboutDetails').textContent =
                `${profile.name}. ${profile.bio}`;

            document.getElementById('profileInitials').textContent =
                initials(profile.name);

            document.getElementById('editName').value =
                profile.name;

            document.getElementById('editLocation').value =
                profile.location;

            document.getElementById('editBio').value =
                profile.bio;
        }

        // Open editor
        document.getElementById('editProfileButton')
            .addEventListener('click', () => {
                show();
                dialog.showModal();
            });

        const close = () => dialog.close();

        document.getElementById('closeProfileDialog')
            .addEventListener('click', close);

        document.getElementById('cancelProfileEdit')
            .addEventListener('click', close);


        // Save changes to Supabase
        document.getElementById('profileForm')
            .addEventListener('submit', async event => {

                event.preventDefault();

                const updatedProfile = {
                    display_name: document.getElementById('editName').value.trim(),
                    location: document.getElementById('editLocation').value.trim(),
                    bio: document.getElementById('editBio').value.trim()
                };

                if (!updatedProfile.display_name) {
                    alert('Please enter your name.');
                    return;
                }

                console.log('Attempting to save:', updatedProfile);
                console.log('Logged-in user ID:', user.id);

                const { data, error } = await supabaseClient
                    .from('profiles')
                    .update(updatedProfile)
                    .eq('id', user.id)
                    .select()
                    .single();

                if (error) {
                    console.error('Profile update failed:', error);
                    alert('Database save failed: ' + error.message);
                    return;
                }

                console.log('Successfully saved to Supabase:', data);

                profile.name = data.display_name;
                profile.location = data.location || '';
                profile.bio = data.bio || '';

                show();
                close();

                alert('Your profile has been saved to Supabase!');

            });


        // Profile tabs
        document.querySelectorAll('[data-tab]').forEach(button => {

            button.addEventListener('click', () => {

                document.querySelectorAll('[data-tab]').forEach(item => {
                    item.classList.toggle('active', item === button);
                });

                ['posts', 'about', 'bookings'].forEach(tab => {
                    document.getElementById(
                        `profile${tab[0].toUpperCase() + tab.slice(1)}`
                    ).hidden = button.dataset.tab !== tab;

                });

            });

        });


        // Load the logged-in user's photographs from Supabase
        const postGrid = document.getElementById('profilePostGrid');
        const emptyState = document.getElementById('profileEmptyState');

        try {

            // Retrieve photographs from Supabase
            const allPosts = await PhotoStore.getAll();

            // Only display photographs belonging to this user
            const userPosts = allPosts.filter(post =>
                post.userId === user.id
            );

            // Update the profile photograph count
            document.getElementById('postCount').textContent =
                userPosts.length;

            // Clear the existing gallery
            postGrid.innerHTML = '';

            if (userPosts.length > 0) {

                emptyState.hidden = true;

                userPosts.forEach(post => {

                    const card = document.createElement('article');
                    card.className = 'profile-post-card';

                    // Display the Supabase image URL directly
                    const image = document.createElement('img');

                    image.src = post.imageUrl;
                    image.alt = post.caption || 'Photography post';
                    image.className = 'profile-gallery-image';

                    // Display the caption
                    const caption = document.createElement('p');
                    caption.textContent = post.caption || '';

                    card.append(image, caption);

                    postGrid.appendChild(card);

                });

            } else {

                emptyState.hidden = false;

            }

        } catch (error) {

            console.error('Could not load photographs:', error);

            emptyState.hidden = false;

        }

        show();

    }


    // BOOKINGS

    function initBookings() {

        const list = document.getElementById('bookingList');

        let filter = 'all';

        function render() {

            const bookings = read('photographicallyBookings', []);

            const visible = bookings.filter(booking =>
                filter === 'all' || booking.status === filter
            );

            if (!visible.length) {

                list.innerHTML = `
                    <div class="no-bookings">

                        ${bookings.length
                            ? 'No bookings match this filter.'
                            : 'You do not have any bookings yet. Explore photographers to request your first session.'
                        }

                        <br><br>

                        <a class="text-link" href="discover.html">
                            Discover photographers →
                        </a>

                    </div>
                `;

                return;

            }

            list.innerHTML = visible.slice().reverse().map(booking => {

                const date = new Date(`${booking.date}T12:00:00`);

                return `
                    <article class="booking-item">

                        <div class="booking-date">
                            <strong>${date.getDate()}</strong>
                            <span>${date.toLocaleDateString(undefined, { month: 'short' })}</span>
                        </div>

                        <div class="booking-details">
                            <h3>
                                ${safe(booking.type)} session with ${safe(booking.photographer)}
                            </h3>

                            <p>
                                ${safe(formatDate(booking.date))}
                                · ${safe(booking.location)}
                                ${booking.notes ? ` · ${safe(booking.notes)}` : ''}
                            </p>
                        </div>

                        <span class="status-pill ${safe(booking.status)}">
                            ${safe(booking.status)}
                        </span>

                        <div class="booking-controls">

                            ${booking.status === 'Pending'
                                ? `<button data-status="Accepted" data-id="${safe(booking.id)}">Mark accepted</button>`
                                : ''
                            }

                            <button data-status="Completed" data-id="${safe(booking.id)}">
                                Complete
                            </button>

                            <button data-delete="${safe(booking.id)}">
                                Remove
                            </button>

                        </div>

                    </article>
                `;

            }).join('');

        }

        document.querySelectorAll('[data-filter]').forEach(button => {

            button.addEventListener('click', () => {

                filter = button.dataset.filter;

                document.querySelectorAll('[data-filter]').forEach(b => {
                    b.classList.toggle('active', b === button);
                });

                render();

            });

        });

        list.addEventListener('click', event => {

            const statusButton = event.target.closest('[data-status]');
            const deleteButton = event.target.closest('[data-delete]');

            let bookings = read('photographicallyBookings', []);

            if (statusButton) {

                bookings = bookings.map(booking =>
                    booking.id === statusButton.dataset.id
                        ? { ...booking, status: statusButton.dataset.status }
                        : booking
                );

                write('photographicallyBookings', bookings);

                render();

            }

            if (deleteButton) {

                bookings = bookings.filter(booking =>
                    booking.id !== deleteButton.dataset.delete
                );

                write('photographicallyBookings', bookings);

                render();

            }

        });

        render();

    }


    // PHOTOGRAPHER PROFILE

    function initPhotographer() {

        const params = new URLSearchParams(location.search);

        const name = params.get('name') || 'Alex Morgan';

        const directory = {

            'Alex Morgan': {
                meta: 'Portrait & editorial · New York',
                bio: 'Creating thoughtful portraits and editorial images with natural light and a focus on genuine moments.'
            },

            'Jordan Lee': {
                meta: 'Portrait photographer · Chicago',
                bio: 'Focused on relaxed portraits, personal stories, and warm natural light.'
            },

            'Taylor Reed': {
                meta: 'Event photographer · Indianapolis',
                bio: 'Capturing events, celebrations, and the small moments that make them memorable.'
            }

        };

        const details = directory[name] || {
            meta: 'Photographer · Community member',
            bio: 'Explore this photographer’s work and send a request to discuss your next session.'
        };

        document.getElementById('creatorName').textContent = name;

        document.getElementById('creatorMeta').textContent = details.meta;

        document.getElementById('creatorBio').textContent = details.bio;

        document.getElementById('creatorInitials').textContent = initials(name);

        document.getElementById('messagePhotographer').href =
            `messages.html?to=${encodeURIComponent(name)}`;

        const date = document.getElementById('shootDate');

        date.min = new Date().toISOString().slice(0, 10);

        document.getElementById('bookingRequestForm').addEventListener('submit', event => {

            event.preventDefault();

            const bookings = read('photographicallyBookings', []);

            const booking = {

                id: `booking-${Date.now()}`,

                photographer: name,

                type: document.getElementById('shootType').value,

                date: date.value,

                location: document.getElementById('shootLocation').value.trim(),

                notes: document.getElementById('shootNotes').value.trim(),

                status: 'Pending'

            };

            bookings.push(booking);

            write('photographicallyBookings', bookings);

            document.getElementById('bookingFeedback').textContent =
                'Your request has been saved in My Bookings.';

            event.target.reset();

            date.min = new Date().toISOString().slice(0, 10);

        });

    }


    // CONTACT

    function initContact() {

        document.getElementById('contactForm').addEventListener('submit', event => {

            event.preventDefault();

            const feedback = document.getElementById('contactFeedback');

            feedback.textContent =
                'Thanks! Your message is recorded in this demo. A live site will need a server or email service to deliver it.';

            event.target.reset();

        });

    }

});
