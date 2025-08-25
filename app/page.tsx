"use client";

import React, { useState } from "react";

import {
  Upload,
  Camera,
  Recycle,
  Trash2,
  Leaf,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";

interface ClassificationResult {
  category: "recyclable" | "non-recyclable" | "compostable" | "hazardous";
  confidence: number;
  tips: string[];
  description: string;
}

const categoryConfig = {
  recyclable: {
    icon: Recycle,
    color: "bg-green-500",
    textColor: "text-green-700 dark:text-green-300",
    bgColor: "bg-green-50 dark:bg-green-950",
    label: "Recyclable",
  },
  "non-recyclable": {
    icon: Trash2,
    color: "bg-red-500",
    textColor: "text-red-700 dark:text-red-300",
    bgColor: "bg-red-50 dark:bg-red-950",
    label: "Non-Recyclable",
  },
  compostable: {
    icon: Leaf,
    color: "bg-green-600",
    textColor: "text-green-700 dark:text-green-300",
    bgColor: "bg-green-50 dark:bg-green-950",
    label: "Compostable",
  },
  hazardous: {
    icon: AlertCircle,
    color: "bg-orange-500",
    textColor: "text-orange-700 dark:text-orange-300",
    bgColor: "bg-orange-50 dark:bg-orange-950",
    label: "Hazardous Waste",
  },
};

// 🔹 Map backend labels (paper, plastic, etc.) to UI categories
function mapBackendClassToCategory(
  predictedClass: string
): ClassificationResult["category"] {
  switch (predictedClass) {
    case "paper":
    case "glass":
    case "plastic":
    case "metal":
    case "cardboard":
      return "recyclable";
    case "trash":
      return "non-recyclable";
    default:
      return "non-recyclable";
  }
}

// 🔹 Provide disposal tips per backend class
function generateTips(predictedClass: string): string[] {
  switch (predictedClass) {
    case "paper":
      return ["Remove staples/tape", "Keep it dry", "Place in recycling bin"];
    case "plastic":
      return [
        "Rinse before recycling",
        "Check local recycling codes",
        "Avoid contamination",
      ];
    case "glass":
      return [
        "Rinse bottles",
        "Remove caps/lids",
        "Do not break before recycling",
      ];
    case "metal":
      return [
        "Rinse cans",
        "Crush if possible",
        "Recycle separately from plastic",
      ];
    case "cardboard":
      return ["Flatten boxes", "Keep dry", "Remove packing tape"];
    case "trash":
      return ["Dispose of in regular trash", "Avoid mixing with recyclables"];
    default:
      return ["Dispose properly according to local guidelines"];
  }
}

export default function WasteClassifier() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [classType, setClassType] = useState(null);
  const NGROK_SERVER = process.env.NEXT_PUBLIC_NGROK_SERVER;

  const handleImageUpload = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        classifyImage(file); // ✅ Send real file to backend
      };
      reader.readAsDataURL(file);
    } else {
      console.log("Invalid file type");
    }
  };

  const classifyImage = async (file: File) => {
    setIsLoading(true);
    setResult(null);
    console.log(file);

    const formData = new FormData();
    formData.append("file", file); // ✅ send File object

    try {
      const response = await fetch(`${NGROK_SERVER}/predict`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Server error: " + response.statusText);
      }

      const data = await response.json();
      console.log(data);
      setClassType(data.predicted_class);

      // ✅ Convert backend response into ClassificationResult
      const mappedResult: ClassificationResult = {
        category: mapBackendClassToCategory(data.predicted_class),
        confidence: Number((data.confidence * 100).toFixed(2)),
        description: `This item is classified as ${data.predicted_class}.`,
        tips: generateTips(data.predicted_class),
      };

      setResult(mappedResult);
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong!");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageUpload(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Recycle className="h-8 w-8 text-green-600" />
            <h1 className="text-2xl font-bold">EcoClassify</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">
              AI-Powered Waste Classification
            </h2>
            <p className="text-muted-foreground text-lg">
              Upload an image of your waste item and get instant classification
              with disposal tips
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="h-5 w-5" />
                  <span>Upload Image</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  {selectedImage ? (
                    <div className="space-y-4">
                      <div className="relative w-full h-48 rounded-lg overflow-hidden">
                        <Image
                          src={selectedImage || "/placeholder.svg"}
                          alt="Uploaded waste item"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedImage(null);
                          setResult(null);
                        }}
                      >
                        Upload Different Image
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Camera className="h-12 w-12 mx-auto text-muted-foreground" />
                      <div>
                        <p className="text-lg font-medium">
                          Drop your image here
                        </p>
                        <p className="text-muted-foreground">
                          or click to browse
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileInput}
                        className="hidden"
                        id="file-upload"
                      />
                      <Button asChild>
                        <label htmlFor="file-upload" className="cursor-pointer">
                          Choose File
                        </label>
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Results Section */}
            <Card>
              <CardHeader>
                <CardTitle>Classification Result</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                      <p>Analyzing your image...</p>
                    </div>
                    <Progress value={33} className="w-full" />
                  </div>
                ) : result ? (
                  <div className="space-y-6">
                    {/* Category Badge */}
                    <div className="flex items-center justify-center">
                      <Badge
                        variant="secondary"
                        className={`${
                          categoryConfig[result.category].bgColor
                        } ${
                          categoryConfig[result.category].textColor
                        } px-4 py-2 text-lg font-semibold`}
                      >
                        {React.createElement(
                          categoryConfig[result.category].icon,
                          {
                            className: "h-5 w-5 mr-2",
                          }
                        )}
                        {categoryConfig[result.category].label +
                          " (" +
                          classType +
                          ")"}
                      </Badge>
                    </div>

                    {/* Confidence Score */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Confidence</span>
                        <span className="text-sm text-muted-foreground">
                          {result.confidence}%
                        </span>
                      </div>
                      <Progress value={result.confidence} className="w-full" />
                    </div>

                    {/* Description */}
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{result.description}</AlertDescription>
                    </Alert>

                    {/* Tips */}
                    <div>
                      <h4 className="font-semibold mb-3">Disposal Tips:</h4>
                      <ul className="space-y-2">
                        {result.tips.map((tip, index) => (
                          <li
                            key={index}
                            className="flex items-start space-x-2"
                          >
                            <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                            <span className="text-sm">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <Recycle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Upload an image to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-4 gap-4 mt-12">
            {Object.entries(categoryConfig).map(([key, config]) => (
              <Card key={key} className="text-center">
                <CardContent className="pt-6">
                  <div
                    className={`w-12 h-12 rounded-full ${config.color} flex items-center justify-center mx-auto mb-3`}
                  >
                    {React.createElement(config.icon, {
                      className: "h-6 w-6 text-white",
                    })}
                  </div>
                  <h3 className="font-semibold mb-2">{config.label}</h3>
                  <p className="text-sm text-muted-foreground">
                    {key === "recyclable" && "Can be processed and reused"}
                    {key === "non-recyclable" && "Goes to regular trash"}
                    {key === "compostable" && "Can decompose naturally"}
                    {key === "hazardous" && "Requires special disposal"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>
            © 2024 EcoClassify. Help make the world cleaner, one classification
            at a time.
          </p>
        </div>
      </footer>
    </div>
  );
}
