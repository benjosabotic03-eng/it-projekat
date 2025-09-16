const fs = require('fs');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const { DEFAULT_USERS } = require('./defaults/users')
const { DEFAULT_POSTS } = require('./defaults/posts')
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const DEFAULTS_INSERTED_LOCKFILE = '.defaults_inserted';

async function insertDefaultUsers() {
    try {
        const saltRounds = 10;

        for (const user of DEFAULT_USERS) {
            const hashedPassword = await bcrypt.hash(user.password, saltRounds);

            if (user.is_admin) {
                await pool.query(
                    'INSERT INTO users (id, username, email, password_hash, is_admin) VALUES ($1, $2, $3, $4, TRUE) ON CONFLICT (id) DO NOTHING',
                    [user.id, user.username, user.email, hashedPassword]
                );
            } else {
                await pool.query(
                    'INSERT INTO users (id, username, email, password_hash) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING',
                    [user.id, user.username, user.email, hashedPassword]
                );
            }
        }

        console.log('Users inserted successfully');
    } catch (error) {
        console.error('Error inserting users:', error);
        throw error;
    }
}

async function insertDefaultPosts() {
    try {
        for (const post of DEFAULT_POSTS) {
            console.log(post)
            const result = await pool.query(
                'INSERT INTO posts (title, content, author_id) VALUES ($1, $2, $3) RETURNING id',
                [post.title, post.content, post.author_id]
            );

            const postId = result.rows[0].id;

            if (post.comments && post.comments.length > 0) {
                for (const comment of post.comments) {
                    await pool.query(
                        'INSERT INTO comments (content, post_id, user_id) VALUES ($1, $2, $3)',
                        [comment.content, postId, comment.user_id]
                    );
                }
            }
        }

        console.log('Posts and comments inserted successfully');
    } catch (error) {
        console.error('Error inserting posts:', error);
        throw error;
    }
}

async function insertDefaults() {
    if (fs.existsSync(DEFAULTS_INSERTED_LOCKFILE)) {
        return;
    }

    await insertDefaultUsers();
    await insertDefaultPosts();

    const fd = fs.openSync(DEFAULTS_INSERTED_LOCKFILE, 'w');
}

module.exports = { insertDefaults };