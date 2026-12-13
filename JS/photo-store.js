
// PHOTOGRAPHICALLY PHOTO STORAGE
// Saves photographs in Supabase Storage and post details in Supabase.

window.PhotoStore = (() => {

    const BUCKET_NAME = 'photos';

    async function getCurrentUser() {
        const { data, error } = await supabaseClient.auth.getUser();

        if (error || !data.user) {
            throw new Error('Please log in before publishing a photograph.');
        }

        return data.user;
    }

    function getFileExtension(file) {
        const extensions = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
            'image/gif': 'gif'
        };

        return extensions[file.type] || 'jpg';
    }

    // Upload a photograph and save its post information.
    async function add(post) {

        const user = await getCurrentUser();

        const extension = getFileExtension(post.image);
        const imagePath = `${user.id}/${post.id}.${extension}`;

        // Upload the actual image to Supabase Storage.
        const { error: uploadError } = await supabaseClient
            .storage
            .from(BUCKET_NAME)
            .upload(imagePath, post.image, {
                contentType: post.image.type,
                upsert: false
            });

        if (uploadError) {
            throw uploadError;
        }

        // Save the photograph's information in the posts table.
        const { data, error: insertError } = await supabaseClient
            .from('posts')
            .insert({
                id: post.id,
                user_id: user.id,
                image_path: imagePath,
                caption: post.caption,
                category: post.category
            })
            .select()
            .single();

        if (insertError) {

            // Remove the uploaded image if saving the post failed.
            await supabaseClient
                .storage
                .from(BUCKET_NAME)
                .remove([imagePath]);

            throw insertError;
        }

        return data;
    }

    // Get posts from Supabase and prepare them for the feed.
    async function getAll() {

        const { data: posts, error } = await supabaseClient
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        if (!posts || posts.length === 0) {
            return [];
        }

        // Get the public image URLs.
        const userIds = [...new Set(posts.map(post => post.user_id))];

        const { data: profiles, error: profileError } = await supabaseClient
            .from('profiles')
            .select('id, display_name, location, avatar_path')
            .in('id', userIds);

        if (profileError) {
            console.warn('Could not load profile details:', profileError);
        }

        const profileMap = new Map(
            (profiles || []).map(profile => [profile.id, profile])
        );

        return posts.map(post => {

            const profile = profileMap.get(post.user_id);

            const { data: imageData } = supabaseClient
                .storage
                .from(BUCKET_NAME)
                .getPublicUrl(post.image_path);

            return {
                id: post.id,
            author: profile?.display_name || 'Photographer',
           location: profile?.location || '',
            avatarUrl: profile?.avatar_path
             ? supabaseClient.storage.from(BUCKET_NAME)
              .getPublicUrl(profile.avatar_path).data.publicUrl
              : '',
               caption: post.caption,
                category: post.category,
                imageUrl: imageData.publicUrl,
                createdAt: new Date(post.created_at).getTime(),
                userId: post.user_id
            };
        });
    }

    // Delete a post and its image from Supabase.
    async function remove(id) {

        const user = await getCurrentUser();

        const { data: post, error: findError } = await supabaseClient
            .from('posts')
            .select('id, user_id, image_path')
            .eq('id', id)
            .single();

        if (findError) {
            throw findError;
        }

        if (post.user_id !== user.id) {
            throw new Error('You can only delete your own photographs.');
        }

        const { data: deletedPost, error: deleteError } =
    await supabaseClient
        .from('posts')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .select('id')
        .single();

if (deleteError || !deletedPost) {
    throw deleteError || new Error('Post could not be deleted.');
}

        const { error: storageError } = await supabaseClient
            .storage
            .from(BUCKET_NAME)
            .remove([post.image_path]);

        if (storageError) {
            console.error('Post deleted, but image cleanup failed:', storageError);
        }
    }

    return {
        add,
        getAll,
        remove
    };

})();
