# Database Setup Instructions for HobbyHub Forum

## Overview
This guide will help you set up the required Supabase database tables for your hobby forum application.

## Required Tables

### 1. Posts Table
Create a table named `posts` with the following columns:

```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author VARCHAR(100) NOT NULL,
  topic VARCHAR(100) NOT NULL,
  image_url TEXT,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Comments Table
Create a table named `comments` with the following columns:

```sql
CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  author VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Setup Steps

### Step 1: Create Supabase Project
1. Go to https://supabase.com/
2. Sign in or create an account
3. Create a new project
4. Wait for the project to be ready

### Step 2: Create Tables
1. Go to the SQL Editor in your Supabase dashboard
2. Run the SQL commands above to create both tables
3. Make sure both tables are created successfully

### Step 3: Configure Row Level Security (Optional but Recommended)
For now, you can disable RLS to get started quickly:

```sql
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE comments DISABLE ROW LEVEL SECURITY;
```

### Step 4: Get Your Project Credentials
1. Go to Settings > API in your Supabase dashboard
2. Copy your:
   - Project URL
   - Anon/Public key

### Step 5: Update Your Project
1. Create a `.env` file in your project root (if not already created)
2. Add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

## Sample Data (Optional)
You can insert some sample posts to test your application:

```sql
INSERT INTO posts (title, content, author, topic, upvotes) VALUES
('Getting Started with Gardening', 'Gardening has been my passion for over 10 years. Here are some tips for beginners...', 'GreenThumb', 'Gardening', 15),
('Best Photography Techniques for Beginners', 'Photography is all about capturing moments. Let me share some techniques...', 'PhotoPro', 'Photography', 8),
('Cooking Italian Pasta from Scratch', 'Making pasta from scratch is easier than you think! Here''s my family recipe...', 'ChefMario', 'Cooking', 23);

INSERT INTO comments (post_id, author, content) VALUES
(1, 'PlantLover', 'Great tips! I just started my herb garden.'),
(1, 'NewGardener', 'Thanks for the advice, very helpful!'),
(2, 'CameraNewbie', 'This really helped me understand aperture better.'),
(3, 'FoodieLife', 'Made this recipe yesterday, absolutely delicious!');
```

## Verification
After setup, your application should be able to:
- ✅ Display posts on the home page
- ✅ Create new posts
- ✅ View post details with comments
- ✅ Edit and delete posts
- ✅ Add comments to posts
- ✅ Upvote posts
- ✅ Search and filter posts

## Troubleshooting
- Make sure your `.env` file is in the root directory (same level as `package.json`)
- Restart your development server after adding environment variables
- Check the browser console for any API errors
- Verify table names match exactly (case-sensitive)

## Next Steps
Once your database is set up, you can:
1. Test all CRUD operations
2. Add user authentication (optional)
3. Implement real-time features with Supabase subscriptions
4. Add post categories or tags
5. Implement user profiles
