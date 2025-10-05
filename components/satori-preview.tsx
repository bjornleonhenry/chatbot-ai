"use client"

import { useState, useEffect, ReactNode, useCallback, useTransition  } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Copy, Download, Eye, EyeOff, FileImage, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import satori from "satori"
import Editor from "@monaco-editor/react"
import { LiveProvider, withLive } from "react-live"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const loadFonts = async () => {
    try {
      // Use Inter from a reliable CDN that serves proper WOFF fonts
      const interFont = await fetch(
        "https://fonts.bunny.net/inter/files/inter-latin-400-normal.woff"
      ).then(res => res.arrayBuffer())
      
      return [
        {
          name: "Inter",
          data: interFont,
          weight: 400 as const,
          style: "normal" as const,
        },
      ]
    } catch (error) {
      console.warn("Failed to load remote font, using fallback:", error)
      
      // Fallback: Create a minimal TTF font data for Satori
      // This is a very basic font that Satori can understand
      const fallbackFont = new Uint8Array([
        0x00, 0x01, 0x00, 0x00, 0x00, 0x0C, 0x00, 0x80, 0x00, 0x03, 0x00, 0x20,
        0x47, 0x44, 0x45, 0x46, 0x00, 0x16, 0x00, 0x14, 0x00, 0x00, 0x01, 0x2C
      ]).buffer
      
      return [
        {
          name: "Arial", 
          data: fallbackFont,
          weight: 400 as const,
          style: "normal" as const,
        },
      ]
    }
  }

interface SatoriPreviewProps {
  jsxCode: string
}

export function SatoriPreview({ jsxCode: defaultJsxCode }: SatoriPreviewProps) {
  const [jsxCode, setJsxCode] = useState(defaultJsxCode)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(true)

  


  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(jsxCode)
      toast.success("JSX code copied to clipboard!")
    } catch (err) {
      toast.error("Failed to copy code")
    }
  }

  const downloadImage = () => {
    if (!imageUrl) return

    const link = document.createElement("a")
    link.href = imageUrl
    link.download = "satori-image.svg"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success("SVG image downloaded!")
  }

  const downloadAsPng = async () => {
    if (!imageUrl) return

    try {
      // Create a canvas element
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        toast.error("Failed to create canvas context")
        return
      }

      // Set canvas dimensions (1200x630 as per Satori config)
      canvas.width = 1200
      canvas.height = 630

      // Create an image element
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = () => {
        // Draw the image on canvas
        ctx.drawImage(img, 0, 0, 1200, 630)
        
        // Convert to PNG and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = "satori-image.png"
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            toast.success("PNG image downloaded!")
          } else {
            toast.error("Failed to generate PNG")
          }
        }, 'image/png')
      }

      img.onerror = () => {
        toast.error("Failed to load image for PNG conversion")
      }

      // Set the image source
      img.src = imageUrl
    } catch (error) {
      console.error("PNG conversion error:", error)
      toast.error("Failed to convert to PNG")
    }
  }

  return (
    <Card className="p-3 sm:p-4 mt-4 space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold">Generated JSX & Preview</h3>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)} className="justify-center sm:justify-start">
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="ml-2">{showPreview ? "Hide Preview" : "Show Preview"}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={copyToClipboard} className="justify-center sm:justify-start">
            <Copy className="w-4 h-4" />
            <span className="ml-2">Copy JSX</span>
          </Button>
          {imageUrl && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="justify-center sm:justify-start">
                  <Download className="w-4 h-4" />
                  <span className="ml-2">Download</span>
                  <ChevronDown className="w-4 h-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={downloadImage}>
                  <Download className="w-4 h-4 mr-2" />
                  Download SVG
                </DropdownMenuItem>
                <DropdownMenuItem onClick={downloadAsPng}>
                  <FileImage className="w-4 h-4 mr-2" />
                  Download PNG
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="bg-muted rounded-lg overflow-hidden">
        <Editor
          height="300px"
          defaultLanguage="jsx"
          value={jsxCode}
          onChange={(value) => setJsxCode(value ?? "")}
          theme="vs-dark"
          options={{
            lineNumbers: "off",
            readOnly: false,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 12,
            wordWrap: "on",
            folding: true,
            lineDecorationsWidth: 10,
            lineNumbersMinChars: 3,
          }}
        />
      </div>

      {showPreview && (
        <LiveProvider code={jsxCode}>  
          <LiveSatori setImageUrl={setImageUrl} imageUrl={imageUrl} />
        </LiveProvider>
      )}
    </Card>
  )
}

const LiveSatori = withLive(({ live , setImageUrl, imageUrl }: {
    live?: { element: React.ComponentType; error: string },
    setImageUrl: (url: string) => void
    imageUrl: string | null
  }) =>  {
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()
    const element = live?.element?.prototype.render()
    
    const generatePreview = useCallback(async (element: ReactNode) => {
    
        setError(null)

        startTransition(async () => {
    
        try {
          // Load fonts first
          const fonts = await loadFonts()
          await new Promise(resolve => setTimeout(resolve, 500))
    
          const svg = await satori(element, {
            width: 1200,
            height: 630,
            fonts: fonts,
          })
    
          const blob = new Blob([svg], { type: "image/svg+xml" })
          const url = URL.createObjectURL(blob)
          startTransition(() => {
            setImageUrl(url)
          })
        } catch (err) {
          setError(`Preview generation error: ${err instanceof Error ? err.message : "Unknown error"}`)
          console.error("Preview generation error:", err)
        }
      })
      }, [setImageUrl])

    useEffect(() => {
        if (element) {
            generatePreview(element)
        }
    }, [element])

    return(
    <div className="space-y-2">
    <h4 className="font-medium">Live Preview (1200x630px)</h4>
    <div className="border rounded-lg p-2 sm:p-4 bg-gray-50 flex items-center justify-center min-h-[400px] overflow-hidden">
      {isPending && (
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">Generating preview...</p>
        </div>
      )}
      {error && (
        <div className="text-center text-red-500">
          <p className="text-sm">{error}</p>
          <Button variant="outline" size="sm" onClick={() => generatePreview(element)} className="mt-2 bg-transparent">
            Retry
          </Button>
        </div>
      )}
      {imageUrl && !isPending && !error && (
        <img
          src={imageUrl || "/placeholder.svg"}
          alt="Satori Preview"
          className="w-full max-w-full h-auto max-h-[300px] sm:max-h-[400px] border rounded shadow-sm object-contain aspect-1200/630"
        />
      )}
    </div>
  </div>
)})
