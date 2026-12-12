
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
   


    // MESSAGES

    // REAL SUPABASE MESSAGING
async function initMessages() {
    // 1. Verify user is logged in
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
        window.location.href = 'auth.html';
        return;
    }

    const currentUserId = user.id;
    let activeRecipientId = null;
    let allProfiles = [];
    let conversations = [];

    const listContainer = document.getElementById('conversationList');
    const chatContainer = document.getElementById('chatMessages');
    const searchInput = document.getElementById('conversationSearch');
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');
    const chatName = document.getElementById('chatName');
    const chatStatus = document.getElementById('chatStatus');
    const chatAvatar = document.querySelector('.chat-header .avatar');
    const countBadge = document.getElementById('conversationCount');

    // Helper: Compute initials
    const getInitials = name =>
        String(name || 'Photographer')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0] || '')
            .join('')
            .toUpperCase() || 'P';

    // Helper: Format message timestamp
    const formatTime = isoDate => {
        if (!isoDate) return '';
        const d = new Date(isoDate);
        return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    };

    // 2. Fetch all registered profiles (excluding self)
    async function loadContacts() {
        const { data: profiles, error } = await supabaseClient
            .from('profiles')
            .select('id, name, location, bio')
            .neq('id', currentUserId);

        if (error) {
            console.error('Error fetching profiles:', error);
            return;
        }
        allProfiles = profiles || [];
    }

    // 3. Fetch all messages involving the current user
    async function fetchMessagesForChat(recipientId) {
        if (!recipientId) return [];

        const { data: messages, error } = await supabaseClient
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${currentUserId},recipient_id.eq.${recipientId}),and(sender_id.eq.${recipientId},recipient_id.eq.${currentUserId})`)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching messages:', error);
            return [];
        }
        return messages || [];
    }

    // 4. Render Conversation Sidebar
    async function renderConversationList() {
        const searchTerm = (searchInput?.value || '').toLowerCase();
        
        // Fetch latest message per profile
        const { data: userMessages } = await supabaseClient
            .from('messages')
            .select('*')
            .or(`sender_id.eq.${currentUserId},recipient_id.eq.${currentUserId}`)
            .order('created_at', { ascending: false });

        conversations = allProfiles.map(profile => {
            const lastMsg = (userMessages || []).find(
                m => (m.sender_id === profile.id && m.recipient_id === currentUserId) ||
                     (m.sender_id === currentUserId && m.recipient_id === profile.id)
            );
            return {
                ...profile,
                lastMessage: lastMsg ? lastMsg.content : 'Start a conversation...',
                lastTime: lastMsg ? lastMsg.created_at : null
            };
        });

        // Filter based on search query
        const filtered = conversations.filter(c =>
            (c.name || 'Photographer').toLowerCase().includes(searchTerm) ||
            (c.location || '').toLowerCase().includes(searchTerm)
        );

        if (countBadge) countBadge.textContent = filtered.length;

        if (!filtered.length) {
            listContainer.innerHTML = '<p class="muted-text" style="padding: 15px;">No contacts found in your community yet.</p>';
            return;
        }

        listContainer.innerHTML = filtered.map(person => `
            <button class="conversation-item ${person.id === activeRecipientId ? 'active' : ''}" data-person="${person.id}">
                <span class="avatar avatar-a">${getInitials(person.name)}</span>
                <span class="conversation-copy">
                    <strong>${person.name || 'Photographer'}</strong>
                    <span>${person.lastMessage}</span>
                </span>
            </button>
        `).join('');
    }

    // 5. Render Active Chat
    async function renderChat() {
        if (!activeRecipientId) {
            chatContainer.innerHTML = '<div class="empty-state" style="margin: auto;"><p>Select a photographer or contact to start messaging.</p></div>';
            if (chatName) chatName.textContent = 'Select Conversation';
            if (chatStatus) chatStatus.textContent = '';
            return;
        }

        const activeProfile = allProfiles.find(p => p.id === activeRecipientId) || { name: 'Photographer' };
        if (chatName) chatName.textContent = activeProfile.name || 'Photographer';
        if (chatStatus) chatStatus.textContent = activeProfile.location || 'Community Member';
        if (chatAvatar) chatAvatar.textContent = getInitials(activeProfile.name);

        const link = document.querySelector('.chat-header .text-link');
        if (link) {
            link.href = `photographer.html?name=${encodeURIComponent(activeProfile.name || '')}`;
            link.style.display = 'inline';
        }

        const messages = await fetchMessagesForChat(activeRecipientId);

        if (!messages.length) {
            chatContainer.innerHTML = '<div class="empty-state" style="margin: auto;"><p>No messages yet. Say hello!</p></div>';
            return;
        }

        chatContainer.innerHTML = messages.map(msg => `
            <div class="message-bubble ${msg.sender_id === currentUserId ? 'mine' : ''}">
                ${msg.content}
                <time>${formatTime(msg.created_at)}</time>
            </div>
        `).join('');

        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // 6. Handle sending messages
    messageForm?.addEventListener('submit', async event => {
        event.preventDefault();
        const text = messageInput.value.trim();
        if (!text || !activeRecipientId) return;

        messageInput.value = '';

        const { error } = await supabaseClient
            .from('messages')
            .insert([{
                sender_id: currentUserId,
                recipient_id: activeRecipientId,
                content: text
            }]);

        if (error) {
            console.error('Failed to send message:', error);
            alert('Could not send message: ' + error.message);
            return;
        }

        await renderChat();
        await renderConversationList();
    });

    // 7. Click listener on conversation list
    listContainer?.addEventListener('click', async event => {
        const item = event.target.closest('[data-person]');
        if (!item) return;

        activeRecipientId = item.dataset.person;
        await renderChat();
        await renderConversationList();
    });

    // 8. Search filter input
    searchInput?.addEventListener('input', renderConversationList);

    // 9. Realtime Listener for incoming chat messages
    supabaseClient
        .channel('realtime:messages')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
            const newMsg = payload.new;
            // If the message is between current user and active recipient, refresh chat immediately
            if (
                (newMsg.sender_id === activeRecipientId && newMsg.recipient_id === currentUserId) ||
                (newMsg.sender_id === currentUserId && newMsg.recipient_id === activeRecipientId)
            ) {
                renderChat();
            }
            renderConversationList();
        })
        .subscribe();

    // 10. Initial load
    await loadContacts();

    // Check if a recipient was passed in the URL (e.g. messages.html?to=<user_id>)
    const urlParams = new URLSearchParams(window.location.search);
    const targetId = urlParams.get('to');
    if (targetId && allProfiles.some(p => p.id === targetId)) {
        activeRecipientId = targetId;
    } else if (allProfiles.length > 0) {
        activeRecipientId = allProfiles[0].id;
    }

    await renderConversationList();
    await renderChat();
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
            bio: data.bio || '',
avatar_path: data.avatar_path || ''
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

           const avatar = document.getElementById('profileInitials');

avatar.textContent = initials(profile.name);

if (profile.avatar_path) {
    const { data: avatarData } = supabaseClient
        .storage
        .from('photos')
        .getPublicUrl(profile.avatar_path);

    const image = document.createElement('img');

    image.src = avatarData.publicUrl;
    image.alt = 'Profile photo';

    image.addEventListener('load', () => {
        avatar.replaceChildren(image);
    });
}

document.getElementById('editAvatar').value = '';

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

                const avatarFile =
    document.getElementById('editAvatar').files[0];

if (avatarFile) {

    const extensions = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp'
    };

    if (!extensions[avatarFile.type]) {
        alert('Please select a JPG, PNG or WebP image.');
        return;
    }

    if (avatarFile.size > 5 * 1024 * 1024) {
        alert('Your profile photo must be under 5 MB.');
        return;
    }

    const extension = extensions[avatarFile.type];

    const avatarPath =
        `${user.id}/avatar-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabaseClient
        .storage
        .from('photos')
        .upload(avatarPath, avatarFile, {
            contentType: avatarFile.type,
            upsert: false
        });

    if (uploadError) {
        alert('Photo upload failed: ' + uploadError.message);
        return;
    }

    updatedProfile.avatar_path = avatarPath;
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
profile.avatar_path = data.avatar_path || '';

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
