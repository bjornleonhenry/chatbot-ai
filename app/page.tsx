"use client"

import type React from "react"

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation"
import { Message, MessageAvatar, MessageContent } from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputButton,
} from "@/components/ai-elements/prompt-input"
import { useState, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { Response } from "@/components/ai-elements/response"
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion"
import { Loader } from "@/components/ai-elements/loader"
import Image from "next/image"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ai-elements/reasoning"
import { SatoriPreview } from "@/components/satori-preview"
import { PlusIcon } from "lucide-react"

const models = [
  // Default first: GPT-5 Mini
  { id: "gpt-5-mini", name: "GPT-5 Mini", provider: "openai" },
  { id: "gpt-5", name: "GPT-5", provider: "openai" },
  { id: "gpt-5-nano", name: "GPT-5 Nano", provider: "openai" },
  // Groq
  { id: "openai/gpt-oss-120b", name: "GPT OSS 120B", provider: "groq" },
  { id: "openai/gpt-oss-20b", name: "GPT OSS 20B", provider: "groq" },
]

const SatoriAssistant = () => {
  const [input, setInput] = useState("")
  const [model, setModel] = useState<string>(models[0].id)
  const [file, setFile] = useState<{url: string, type: string} | null>(null)
  const currentProvider = models.find((m) => m.id === model)?.provider || "openai"
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const { messages, sendMessage, status } = useChat()

  const suggestions = [
    "Create a blog post Open Graph image with title and author",
    "Design a product showcase card with pricing",
    "Make a social media quote card with gradient background",
    "Generate a conference speaker card with photo placeholder",
    "Create a newsletter signup card with call-to-action",
    "Design a minimalist portfolio preview card",
  ]

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage({
      role: 'user',
      parts: [
        // check if imageUrl is defined, if so, add it to the message
        ...(!!file
          ? [
              {
                type: 'file' as const,
                mediaType: file.type,
                url: file.url,
              },
            ]
          : []),
        { type: 'text' as const, text: suggestion },
      ],
      metadata: { modelId: model, provider: currentProvider },
    })
    setFile(null)
  }

  const handleFileInput = () => {
    fileInputRef.current?.click()
  }

  const onFileSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      setFile({ url: dataUrl, type: file.type })
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim()) {
      sendMessage({
        role: 'user',
        parts: [
          // check if imageUrl is defined, if so, add it to the message
          ...(!!file
            ? [
                {
                  type: 'file' as const,
                  mediaType: file.type,
                  url: file.url,
                },
              ]
            : []),
          { type: 'text' as const, text: input },
        ],
        metadata: { modelId: model, provider: currentProvider },
      })
      setInput("")
      setFile(null)
    }
  }

  const extractJsxFromMessage = (content: string): string => {
    const jsxMatch = content.match(/```jsx\n([\s\S]*?)\n```/)
    return jsxMatch ? jsxMatch[1] : ""
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="mb-4 sm:mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Satori Assistant</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Generate beautiful Open Graph images with JSX</p>
        </div>

        <Conversation className="h-full">
          <ConversationContent>
            {messages.map((message) => {
              return (
                <div key={message.id} className="space-y-4">
                  <Message from={message.role}>
                    <MessageContent>
                      {message.parts.map((part, i) => {
                        switch (part.type) {
                          case "text":
                            return (
                              <div key={`${message.id}-${i}`}>
                                <Response>{part.text}</Response>
                                {message.role === "assistant" && extractJsxFromMessage(part.text) && (
                                  <SatoriPreview jsxCode={extractJsxFromMessage(part.text)} />
                                )}
                              </div>
                            )
                          case "reasoning":
                            return (
                              <Reasoning
                                key={`${message.id}-${i}`}
                                className="w-full"
                                isStreaming={status === "streaming"}
                              >
                                <ReasoningTrigger />
                                <ReasoningContent>{part.text}</ReasoningContent>
                              </Reasoning>
                            )
                          case "file":
                            if (part.mediaType?.startsWith("image/")) {
                              return (
                                <div key={`${message.id}-${i}`} className="my-2">
                                  <img
                                    src={part.url || "/placeholder.svg"}
                                    alt={part.filename || "Attached image"}
                                    className="max-w-sm rounded-lg border"
                                  />
                                  <p className="text-xs text-muted-foreground mt-1">{part.filename}</p>
                                </div>
                              )
                            }
                            return null
                          default:
                            return null
                        }
                      })}
                    </MessageContent>
                    <MessageAvatar
                      name={message.role === "user" ? "User" : "Satori"}
                      src={
                        message.role === "user" ? "https://github.com/bjornleonhenry.png" : "https://github.com/vercel.png"
                      }
                    />
                  </Message>
                </div>
              )
            })}
            {status === "submitted" && <Loader />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <Suggestions className="px-4">
          {suggestions.map((s) => (
            <Suggestion key={s} suggestion={s} onClick={() => handleSuggestionClick(s)} />
          ))}
        </Suggestions>

        <PromptInput onSubmit={handleSubmit} className="mt-4">
          {/* Image preview */}
          {file && (
            <div className="mb-3 p-3 border rounded-lg bg-muted/50">
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={() => setFile(null)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Remove
                </button>
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={file.url}
                  alt="Uploaded image"
                  className="w-16 h-16 object-cover rounded border"
                />
                <div className="text-xs text-muted-foreground">
                  <p>Type: {file.type}</p>
                  <p>Size: {file.url.length > 1000000 ? `${(file.url.length / 1000000).toFixed(1)}MB` : `${(file.url.length / 1000).toFixed(1)}KB`}</p>
                </div>
              </div>
            </div>
          )}
          <PromptInputTextarea
            onChange={(e) => setInput(e.target.value)}
            value={input}
            placeholder="Describe the Open Graph image you want to create..."
          />
          <PromptInputToolbar>
            <PromptInputTools>
              <PromptInputButton onClick={handleFileInput}>
                <PlusIcon size={16} />
                <span className="sr-only">Add image</span>
              </PromptInputButton>
              <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={onFileSelected} />
              <PromptInputModelSelect onValueChange={(value) => setModel(value)} value={model}>
                <PromptInputModelSelectTrigger>
                  <PromptInputModelSelectValue />
                </PromptInputModelSelectTrigger>
                <PromptInputModelSelectContent>
                  {models.map((m) => (
                    <PromptInputModelSelectItem key={m.id} value={m.id} className="flex items-center gap-2">
                      {m.provider === "openai" && (
                        <Image
                          src="https://github.com/openai.png"
                          alt="OpenAI"
                          width={16}
                          height={16}
                          className="rounded"
                        />
                      )}
                      {m.provider === "groq" && (
                        <Image
                          src="https://github.com/groq.png"
                          alt="Groq"
                          width={16}
                          height={16}
                          className="rounded"
                        />
                      )}
                      {m.name}
                    </PromptInputModelSelectItem>
                  ))}
                </PromptInputModelSelectContent>
              </PromptInputModelSelect>
            </PromptInputTools>
            <PromptInputSubmit disabled={!input} status={status} />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  )
}

export default SatoriAssistant
