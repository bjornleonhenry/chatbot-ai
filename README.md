# Chatbot AI

An advanced AI-powered chatbot application for generating Open Graph images using JSX. Built with Next.js and integrated with multiple AI providers including OpenAI and Groq.

## Preview

![Chatbot AI](./public/chatbot-ai.png)

[Live Demo](https://chatbot-ai.bjornleonhenry.com)

## Features

- **AI-Powered Image Generation**: Generate beautiful Open Graph images using natural language descriptions
- **Multiple AI Providers**: Support for OpenAI GPT models and Groq's fast inference
- **JSX Code Generation**: AI generates JSX code for creating custom images
- **Live Preview**: Real-time preview of generated images using Satori
- **File Upload**: Upload images to use as context for generation
- **Model Selection**: Choose between different AI models for optimal results
- **Modern UI**: Clean, responsive interface built with Radix UI and Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **AI Integration**: Vercel AI SDK
- **Image Generation**: Satori
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- API keys for AI providers (OpenAI and/or Groq)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/bjornleonhenry/chatbot-ai.git
cd chatbot-ai
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Add your API keys to `.env.local`:
```
OPENAI_API_KEY=your_openai_api_key
GROQ_API_KEY=your_groq_api_key
```

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint

## Project Structure

```
chatbot-ai/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── chat/          # Chat API endpoint
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main chatbot interface
├── components/            # React components
│   ├── ai-elements/      # AI-specific UI components
│   ├── ui/               # Reusable UI components
│   └── satori-preview.tsx # Image preview component
├── hooks/                # Custom React hooks
└── lib/                  # Utility functions
```

## Usage

1. **Describe Your Image**: Enter a description of the Open Graph image you want to create
2. **Upload Context** (Optional): Upload an image to provide visual context
3. **Select Model**: Choose between different AI models for generation
4. **Generate**: Submit your request and watch the AI generate JSX code
5. **Preview**: View the generated image in real-time
6. **Use Suggestions**: Try the predefined suggestions for quick starts

## AI Models Supported

- **OpenAI**: GPT-5 Mini, GPT-5, GPT-5 Nano
- **Groq**: GPT OSS 120B, GPT OSS 20B

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key
- `GROQ_API_KEY` - Your Groq API key

## Deployment

This project is optimized for deployment on Vercel:

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

**Bjorn Leon Henry**
- Website: [bjornleonhenry.com](https://bjornleonhenry.com)
- GitHub: [@bjornleonhenry](https://github.com/bjornleonhenry)

---

Built with Next.js and powered by AI