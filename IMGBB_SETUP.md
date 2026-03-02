## BB Image Upload Setup

## What is ImgBB?

ImgBB is a free image hosting service with unlimited uploads and no storage limits. Perfect for your story cover images.

## Step 1: Get Your Free API Key (2 minutes)

1. Go to [ImgBB API page](https://api.imgbb.com/)
2. Click **"Get API Key"** button
3. Sign up with email or use social login (Google/Facebook/Twitter)
4. Once logged in, you'll see your API key immediately
5. Copy the API key (format: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

## Step 2: Add API Key to Backend

1. Open `backend/.env` file
2. Add this line:
   ```
   IMGBB_API_KEY=your_api_key_here
   ```
3. Replace `your_api_key_here` with the key you copied
4. Save the file

## Step 3: Install Required Package

```bash
cd backend
npm install axios
```

## Step 4: Restart Backend Server

```bash
npm start
```

## That's It! 🎉

Your image uploads will now work. ImgBB will:

- Store images permanently (no expiration)
- Provide fast CDN delivery
- Return direct image URLs
- Work on free tier forever

## ImgBB Free Tier Limits

- **Uploads**: Unlimited
- **Storage**: Unlimited
- **Bandwidth**: Unlimited
- **Max file size**: 32MB per image
- **API calls**: Fair use (no hard limit)

## Testing

1. Go to your story creation page
2. Click "Upload Cover Image"
3. Select an image
4. It should upload successfully and show preview

## Troubleshooting

**Error: "Invalid API key"**

- Check that you copied the full API key (32 characters)
- Make sure there are no spaces before/after the key in .env
- Restart your backend server after adding the key

**Error: "File too large"**

- ImgBB max size is 32MB
- Your app limits to 5MB (this is fine)

**Upload timeout**

- ImgBB is usually very fast (1-3 seconds)
- Check your internet connection
- Try a smaller image
