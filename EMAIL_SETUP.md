# Email Configuration for Portfolio Contact Form

## Gmail App Password Setup

To enable email functionality, you need to create a Gmail App Password:

1. Go to your Google Account: https://myaccount.google.com/
2. Navigate to **Security**
3. Enable **2-Step Verification** (if not already enabled)
4. Go to **App Passwords** (search for it in settings)
5. Generate a new app password for "Mail"
6. Copy the 16-character password

## Setting Up Environment Variable

### Option 1: Using .env file (Recommended)

1. Install dotenv:
   ```bash
   npm install dotenv
   ```

2. Create a `.env` file in the project root:
   ```
   EMAIL_PASSWORD=your-16-char-app-password-here
   ```

3. Add to `.gitignore`:
   ```
   .env
   ```

4. Update `server.js` to load dotenv at the top:
   ```javascript
   require('dotenv').config();
   ```

### Option 2: Direct replacement (Not recommended for production)

Replace `process.env.EMAIL_PASSWORD || 'your-app-password-here'` in `server.js` with your actual app password.

**WARNING**: Never commit your actual password to Git!

## Testing

1. Start the server: `npm start`
2. Fill out the contact form
3. Check your email inbox for the submission

## Alternative: Using FormSubmit (No backend needed)

If you prefer not to handle emails server-side, you can use FormSubmit:

1. Change form action to: `https://formsubmit.co/iamkarthikeyen@gmail.com`
2. Add `method="POST"` to the form
3. No server-side code needed!
