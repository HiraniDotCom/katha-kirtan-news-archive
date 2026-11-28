"use client";

import { useState } from "react";
import emailjs from "@emailjs/browser";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/app/lib/firebase";
import { Category, VideoItem } from "@/app/components/VideoCard";

const EMAILJS_SERVICE_ID = "service_lfvi14h";
const EMAILJS_TEMPLATE_ID = "template_onlzcwr";
const EMAILJS_PUBLIC_KEY = "A6ds1qhmaDYSxiRr9";

interface VideoFormProps {
  isAdmin: boolean;
  existingVideos: VideoItem[];
}

const extractYouTubeId = (inputUrl: string): string | null => {
  const regExp =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|live\/|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = inputUrl.match(regExp);
  return match ? match[1] : null;
};

const fetchYouTubeTitle = async (videoId: string): Promise<string> => {
  const ytHost = ["www", "youtube", "com"].join(".");
  const noembedHost = ["noembed", "com"].join(".");
  const watchUrl = `https://${ytHost}/watch?v=${videoId}`;

  try {
    const res = await fetch(
      `https://${noembedHost}/embed?url=${encodeURIComponent(watchUrl)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.title) return data.title;
    }
  } catch {}

  try {
    const res = await fetch(
      `https://${ytHost}/oembed?url=${encodeURIComponent(watchUrl)}&format=json`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.title) return data.title;
    }
  } catch {}

  return "Untitled Video";
};

export default function VideoForm({ isAdmin, existingVideos }: VideoFormProps) {
  const [url, setUrl] = useState("");
  const [customTitle, setCustomTitle] = useState("");
  const [category, setCategory] = useState<Category>("Katha");
  const [suggestedBy, setSuggestedBy] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const videoId = extractYouTubeId(url.trim());
    if (!videoId) {
      setError("Please enter a valid YouTube link.");
      return;
    }

    const duplicate = existingVideos.find((v) => v.videoId === videoId);
    if (duplicate) {
      setError(
        `Duplicate video: "${duplicate.title}" is already in the archive under ${duplicate.category}.`
      );
      return;
    }

    setLoading(true);
    try {
      const finalTitle = customTitle.trim()
        ? customTitle.trim()
        : await fetchYouTubeTitle(videoId);

      if (isAdmin) {
        await addDoc(collection(db, "videos"), {
          title: finalTitle,
          url: url.trim(),
          videoId,
          category,
          createdAt: serverTimestamp(),
        });
        setSuccessMsg("Video added directly to the archive.");
      } else {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            title: finalTitle,
            url: url.trim(),
            category,
            suggested_by: suggestedBy.trim() || "Anonymous",
          },
          EMAILJS_PUBLIC_KEY
        );
        setSuccessMsg("Thank you! Your suggestion has been emailed to the admin.");
      }

      setUrl("");
      setCustomTitle("");
      setSuggestedBy("");
    } catch (err: unknown) {
      let msg = "Unknown error";
      if (typeof err === "object" && err !== null) {
        if ("text" in err && typeof err.text === "string") msg = err.text;
        else if ("message" in err && typeof err.message === "string") msg = err.message;
      }
      setError(`Submission failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 space-y-4"
    >
      <h2 className="font-semibold text-stone-800">
        {isAdmin ? "Add Video to Archive" : "Suggest a YouTube Video"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          type="url"
          placeholder="Paste YouTube URL (Required)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="border border-stone-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <input
          type="text"
          placeholder="Title (Optional - auto-fetches)"
          value={customTitle}
          onChange={(e) => setCustomTitle(e.target.value)}
          className="border border-stone-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          className="border border-stone-300 rounded-lg px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="Katha">Katha</option>
          <option value="Kirtan">Kirtan</option>
          <option value="News/Updates">News/Updates</option>
        </select>
      </div>

      {!isAdmin && (
        <input
          type="text"
          placeholder="Your Name (Optional)"
          value={suggestedBy}
          onChange={(e) => setSuggestedBy(e.target.value)}
          className="w-full md:w-1/3 border border-stone-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      )}

      {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
      {successMsg && <p className="text-emerald-700 text-sm">{successMsg}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full md:w-auto bg-amber-700 hover:bg-amber-800 text-white font-medium px-6 py-2 rounded-lg transition disabled:opacity-50"
      >
        {loading
          ? "Processing..."
          : isAdmin
          ? "Add to Archive"
          : "Email Suggestion"}
      </button>
    </form>
  );
}
