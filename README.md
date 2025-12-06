# Telegram AI Assistant

This is a Next.js application that powers an intelligent Telegram bot using Firebase for data storage and Genkit for AI-driven responses.

## Getting Started

To get your Telegram assistant up and running, you need to follow these setup steps.

### 1. Create a Telegram Bot

- **Talk to BotFather**: Open Telegram, find the `@BotFather` account, and start a conversation.
- **Create a new bot**: Send the `/newbot` command and follow the instructions to choose a name and username for your bot.
- **Get your token**: BotFather will provide you with an API token. This is a secret key. Copy it and keep it safe.

### 2. Configure Environment Variables

You need to provide the bot token and other secrets to the application.

- **Create the `.env.local` file**: This file must be created in the **root directory** of the project. The root directory is the main folder that contains files like `package.json`, `next.config.ts`, and the `src` folder.
- **Add the variables**: Open the `.env.local` file and add the following lines, replacing the placeholder values with your actual credentials.

```
TELEGRAM_BOT_TOKEN="YOUR_TELEGRAM_BOT_TOKEN_HERE"
TELEGRAM_SECRET_TOKEN="CREATE_A_STRONG_RANDOM_SECRET_HERE"
```

### 3. Set Up Firebase Data

The bot uses Firestore to manage promotions.

- **Go to the Firebase Console**: Navigate to your Firebase project.
- **Open Firestore**: Go to the "Firestore Database" section.
- **Create a `promotions` collection**: Add a new collection named `promotions`.
- **Add a sample promocode**: Create a new document in the `promotions` collection with the following fields:
  - `promotionCode` (string): `WELCOME2024`
  - `startDate` (timestamp): A date in the past
  - `endDate` (timestamp): A date in the future
  - `isActive` (boolean): `true`
  - `prizeDescription` (string): `10% off your next purchase`

### 4. Set the Webhook

After deploying your application, you must tell Telegram where to send messages.

- **Run the `setWebhook` command**: Use `curl` in your terminal or paste the generated URL into your browser. Replace the placeholders with your deployed app's URL, your bot token, and your secret token.

```bash
curl -F "url=https://YOUR_DEPLOYED_APP_URL/api/telegram" -F "secret_token=YOUR_SECRET_TOKEN" https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook
```

---

## Deploying to Netlify

Since Firebase App Hosting requires a billing account, you can use Netlify as an alternative.

### Step 1: Create `netlify.toml` file

Create a new file named `netlify.toml` in the root of your project and paste the following content into it. This file tells Netlify how to build your site.

```toml
# File: netlify.toml

[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  # Set the Node.js version
  NODE_VERSION = "20"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

### Step 2: Deploy on Netlify

1.  Create an account on [Netlify](https://www.netlify.com/).
2.  Connect your GitHub/GitLab/Bitbucket account where your code is stored.
3.  Click "Add new site" -> "Import an existing project".
4.  Select your repository.
5.  Netlify should automatically detect the settings from `netlify.toml`.
6.  **Crucially**, before deploying, go to "Site settings" -> "Build & deploy" -> "Environment" and add your environment variables:
    - `TELEGRAM_BOT_TOKEN`: Your token from BotFather.
    - `TELEGRAM_SECRET_TOKEN`: The secret token you created.
    - `GEMINI_API_KEY`: You will need a Gemini API Key for the AI to work. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).
7.  Click "Deploy site". Netlify will build and deploy your application. Once done, you will get a public URL.
8.  Use this new URL to set your Telegram webhook as described in Step 4 above.
