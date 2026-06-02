import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Upload, Download, RotateCcw } from "lucide-react";
import { toast } from "sonner";

/**
 * Pixel Sprite Generator - Retro Arcade Aesthetic
 * Design: 1980s arcade cabinet with neon colors, scanline effects, and pixel-perfect rendering
 * Features: Image upload, pixel size control, color palette reduction, real-time preview
 */

interface SpriteSettings {
  pixelSize: number;
  colorCount: number;
  brightness: number;
}

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [spritePreview, setSpritePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [settings, setSettings] = useState<SpriteSettings>({
    pixelSize: 8,
    colorCount: 16,
    brightness: 100,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img.src);
        generateSprite(img);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const generateSprite = async (img: HTMLImageElement) => {
    setIsProcessing(true);
    try {
      // Simulate processing delay for visual feedback
      await new Promise((resolve) => setTimeout(resolve, 500));

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Calculate dimensions
      const maxDim = 256;
      let width = img.width;
      let height = img.height;
      if (width > height) {
        height = Math.round((height / width) * maxDim);
        width = maxDim;
      } else {
        width = Math.round((width / height) * maxDim);
        height = maxDim;
      }

      // Create temporary canvas for downsampling
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = Math.ceil(width / settings.pixelSize);
      tempCanvas.height = Math.ceil(height / settings.pixelSize);
      const tempCtx = tempCanvas.getContext("2d");
      if (!tempCtx) return;

      tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);

      // Apply color quantization (simplified k-means style)
      const imageData = tempCtx.getImageData(
        0,
        0,
        tempCanvas.width,
        tempCanvas.height
      );
      const data = imageData.data;

      // Quantize colors
      for (let i = 0; i < data.length; i += 4) {
        const r = Math.round((data[i] / 255) * (settings.colorCount - 1)) * (255 / (settings.colorCount - 1));
        const g = Math.round((data[i + 1] / 255) * (settings.colorCount - 1)) * (255 / (settings.colorCount - 1));
        const b = Math.round((data[i + 2] / 255) * (settings.colorCount - 1)) * (255 / (settings.colorCount - 1));
        const brightness = settings.brightness / 100;

        data[i] = Math.min(255, Math.round(r * brightness));
        data[i + 1] = Math.min(255, Math.round(g * brightness));
        data[i + 2] = Math.min(255, Math.round(b * brightness));
      }
      tempCtx.putImageData(imageData, 0, 0);

      // Scale up to final size
      canvas.width = tempCanvas.width * settings.pixelSize;
      canvas.height = tempCanvas.height * settings.pixelSize;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        tempCanvas,
        0,
        0,
        tempCanvas.width,
        tempCanvas.height,
        0,
        0,
        canvas.width,
        canvas.height
      );

      setSpritePreview(canvas.toDataURL("image/png"));
      toast.success("Sprite generated successfully!");
    } catch (error) {
      console.error("Error generating sprite:", error);
      toast.error("Failed to generate sprite");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!spritePreview) {
      toast.error("No sprite to download");
      return;
    }
    const link = document.createElement("a");
    link.href = spritePreview;
    link.download = `sprite-${Date.now()}.png`;
    link.click();
    toast.success("Sprite downloaded!");
  };

  const handleReset = () => {
    setUploadedImage(null);
    setSpritePreview(null);
    setSettings({ pixelSize: 8, colorCount: 16, brightness: 100 });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSettingChange = (key: keyof SpriteSettings, value: number) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    if (uploadedImage) {
      const img = new Image();
      img.onload = () => generateSprite(img);
      img.src = uploadedImage;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-950 via-slate-900 to-purple-950 text-white p-4 md:p-8">
      {/* Scanline overlay effect */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <div
          className="absolute inset-0 bg-repeat"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255, 255, 255, 0.03) 2px, rgba(255, 255, 255, 0.03) 4px)",
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-magenta-400 to-lime-400 animate-pulse">
            PIXEL SPRITE GENERATOR
          </h1>
          <p className="text-cyan-300 text-lg font-mono tracking-widest">[ ARCADE MODE ACTIVATED ]</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 border-2 border-magenta-500/50 p-6 space-y-6">
              {/* Upload Section */}
              <div>
                <label className="block text-cyan-400 font-mono text-sm mb-3 uppercase tracking-wider">
                  &gt; Upload Image
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-black font-bold py-3 rounded-none border-2 border-cyan-300 shadow-lg shadow-cyan-500/50 transition-all duration-150 active:scale-95"
                >
                  <Upload className="mr-2 h-5 w-5" />
                  SELECT IMAGE
                </Button>
              </div>

              {/* Settings */}
              {uploadedImage && (
                <div className="space-y-4 border-t border-magenta-500/30 pt-4">
                  {/* Pixel Size */}
                  <div>
                    <label className="block text-lime-400 font-mono text-xs mb-2 uppercase tracking-wider">
                      Pixel Size: {settings.pixelSize}px
                    </label>
                    <Slider
                      value={[settings.pixelSize]}
                      onValueChange={(value) =>
                        handleSettingChange("pixelSize", value[0])
                      }
                      min={2}
                      max={16}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Color Count */}
                  <div>
                    <label className="block text-lime-400 font-mono text-xs mb-2 uppercase tracking-wider">
                      Colors: {settings.colorCount}
                    </label>
                    <Slider
                      value={[settings.colorCount]}
                      onValueChange={(value) =>
                        handleSettingChange("colorCount", value[0])
                      }
                      min={2}
                      max={256}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Brightness */}
                  <div>
                    <label className="block text-lime-400 font-mono text-xs mb-2 uppercase tracking-wider">
                      Brightness: {settings.brightness}%
                    </label>
                    <Slider
                      value={[settings.brightness]}
                      onValueChange={(value) =>
                        handleSettingChange("brightness", value[0])
                      }
                      min={50}
                      max={150}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {uploadedImage && (
                <div className="space-y-2 border-t border-magenta-500/30 pt-4">
                  <Button
                    onClick={handleDownload}
                    disabled={!spritePreview}
                    className="w-full bg-gradient-to-r from-lime-500 to-lime-600 hover:from-lime-400 hover:to-lime-500 text-black font-bold py-2 rounded-none border-2 border-lime-300 shadow-lg shadow-lime-500/50 transition-all duration-150 active:scale-95 disabled:opacity-50"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    DOWNLOAD
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="w-full bg-transparent border-2 border-magenta-500 text-magenta-400 hover:bg-magenta-500/10 font-bold py-2 rounded-none transition-all duration-150 active:scale-95"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    RESET
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-2 border-cyan-500/50 p-6 flex flex-col items-center justify-center min-h-96">
              {!uploadedImage ? (
                <div className="text-center">
                  <p className="text-cyan-300 font-mono text-lg mb-4">
                    [ AWAITING INPUT ]
                  </p>
                  <p className="text-slate-400 text-sm">Upload an image to begin sprite generation</p>
                </div>
              ) : isProcessing ? (
                <div className="text-center">
                  <div className="inline-block animate-spin mb-4">
                    <div className="w-12 h-12 border-4 border-cyan-500 border-t-magenta-500 rounded-full"></div>
                  </div>
                  <p className="text-lime-400 font-mono">[ PROCESSING... ]</p>
                </div>
              ) : spritePreview ? (
                <div className="w-full flex flex-col items-center">
                  <div className="border-4 border-magenta-500 shadow-lg shadow-magenta-500/50 bg-black p-4 mb-4">
                    <img
                      src={spritePreview}
                      alt="Generated sprite"
                      className="max-w-full max-h-64 image-rendering-pixelated"
                      style={{ imageRendering: "pixelated" }}
                    />
                  </div>
                  <p className="text-cyan-300 font-mono text-sm">
                    [ SPRITE READY ]
                  </p>
                </div>
              ) : null}
              <canvas ref={canvasRef} className="hidden" />
            </Card>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center text-slate-500 font-mono text-xs">
          <p>PIXEL SPRITE GENERATOR v1.0 | FOR GAME DEVELOPMENT</p>
        </div>
      </div>
    </div>
  );
}
