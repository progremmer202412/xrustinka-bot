import { Bot, BrainCircuit, MessagesSquare, Database, Terminal, Gift } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ChatBubble from "@/components/chat-bubble";

const features = [
  {
    icon: <MessagesSquare className="h-8 w-8 text-primary" />,
    title: "Message Receiving",
    description: "Seamlessly receives messages from users via the Telegram API, ensuring no interaction is missed.",
  },
  {
    icon: <BrainCircuit className="h-8 w-8 text-primary" />,
    title: "Contextual AI Responses",
    description: "Utilizes GenAI to analyze message context and conversation history, providing intelligent and relevant replies.",
  },
  {
    icon: <Gift className="h-8 w-8 text-primary" />,
    title: "Promocode Validation",
    description: "Handles `/promocode` commands to validate codes against a database, checking for validity and previous usage.",
  },
  {
    icon: <Database className="h-8 w-8 text-primary" />,
    title: "Firestore Integration",
    description: "Securely stores user data, promotion details, and conversation history in a persistent Firestore database.",
  },
];

const heroImage = PlaceHolderImages.find(p => p.id === 'hero-telegram');

export default function Home() {
  const webhookUrl = 'YOUR_DEPLOYED_APP_URL/api/telegram';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="flex items-center space-x-2">
            <Bot className="h-6 w-6 text-primary" />
            <span className="font-bold">Telegram Assistant</span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container py-12 md:py-24 lg:py-32">
          <div className="grid gap-8 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col justify-center space-y-4">
              <Badge variant="outline" className="w-fit">Powered by GenAI & Firebase</Badge>
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none font-headline">
                Your Intelligent Telegram Assistant
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                An AI-powered bot that understands context, validates promocodes, and provides smart, helpful responses directly in Telegram.
              </p>
            </div>
            <div className="relative overflow-hidden rounded-lg">
              {heroImage && (
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={1200}
                  height={800}
                  data-ai-hint={heroImage.imageHint}
                  className="object-cover w-full h-full"
                  priority
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            </div>
          </div>
        </section>

        <section id="features" className="container py-12 md:py-24">
          <div className="flex flex-col items-center text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Core Features</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl">
              Everything you need to build a powerful and responsive Telegram bot.
            </p>
          </div>
          <div className="mx-auto grid justify-center gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="text-left">
                <CardHeader>
                  {feature.icon}
                </CardHeader>
                <CardContent className="space-y-2">
                  <CardTitle className="text-xl font-headline">{feature.title}</CardTitle>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="setup" className="container py-12 md:py-24 bg-card border rounded-lg">
          <div className="flex flex-col items-center text-center space-y-4 mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">How to Use</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl">
              Follow these simple steps to get your Telegram Assistant up and running.
            </p>
          </div>
          <div className="mx-auto max-w-4xl grid gap-8">
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">1</div>
              <div>
                <h3 className="text-lg font-semibold">Get a Bot Token</h3>
                <p className="text-muted-foreground">
                  Talk to <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-primary underline">BotFather</a> on Telegram to create a new bot and obtain your unique API token.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">2</div>
              <div>
                <h3 className="text-lg font-semibold">Set Environment Variables</h3>
                <p className="text-muted-foreground">
                  Create a <code className="font-mono text-sm bg-muted p-1 rounded-sm">.env.local</code> file in your project root and add your token and a secret token for the webhook:
                </p>
                <pre className="mt-2 w-full bg-muted p-4 rounded-md text-sm overflow-x-auto">
                  <code className="text-muted-foreground">{'TELEGRAM_BOT_TOKEN="YOUR_TOKEN_HERE"\nTELEGRAM_SECRET_TOKEN="A_STRONG_SECRET_TOKEN"'}</code>
                </pre>
              </div>
            </div>
            <div className="flex items-start space-x-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">3</div>
                <div>
                    <h3 className="text-lg font-semibold">Set Up Firebase</h3>
                    <p className="text-muted-foreground">
                        This project is now connected to a Firebase project. You need to add some sample data to your Firestore database. Go to the Firebase Console, select your project, and in the Firestore Database section, create a collection called `promotions`.
                    </p>
                    <p className="text-muted-foreground mt-2">
                        Add a document with the following fields:
                    </p>
                    <ul className="list-disc pl-5 mt-2 text-muted-foreground text-sm">
                        <li>`promotionCode` (string): `WELCOME2024`</li>
                        <li>`startDate` (timestamp): A date in the past</li>
                        <li>`endDate` (timestamp): A date in the future</li>
                        <li>`isActive` (boolean): `true`</li>
                        <li>`prizeDescription` (string): `10% off your next purchase`</li>
                    </ul>
                </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">4</div>
              <div>
                <h3 className="text-lg font-semibold">Set Webhook</h3>
                <p className="text-muted-foreground">
                  After deploying your app, run the following command in your terminal (or browser) to tell Telegram where to send updates. Replace YOUR_BOT_TOKEN, YOUR_DEPLOYED_APP_URL and A_STRONG_SECRET_TOKEN.
                </p>
                <pre className="mt-2 w-full bg-muted p-4 rounded-md text-sm overflow-x-auto">
                  <code className="text-muted-foreground">
                    {'curl -F "url='}{webhookUrl}{'" -F "secret_token=A_STRONG_SECRET_TOKEN" https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook'}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </section>
        
        <section id="demo" className="container py-12 md:py-24">
            <div className="flex flex-col items-center text-center space-y-4 mb-12">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Demonstration</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl">
                    See a sample interaction with the Telegram Assistant.
                </p>
            </div>
            <div className="mx-auto max-w-md bg-card border rounded-lg shadow-lg p-4 space-y-4">
                <ChatBubble message="/promocode WELCOME2024" sender="user" />
                <ChatBubble message="Congratulations! You've successfully redeemed the code. Your prize: 10% off your next purchase" sender="bot" />
                <ChatBubble message="/promocode WELCOME2024" sender="user" />
                <ChatBubble message="You have already used this promotion code." sender="bot" />
            </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          Built with Next.js, Firebase, and Genkit.
        </div>
      </footer>
    </div>
  );
}
