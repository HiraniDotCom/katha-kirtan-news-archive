"use client";

import { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { db, auth, googleProvider } from "@/app/lib/firebase";
import VideoCard, { Category, VideoItem } from "@/app/components/VideoCard";
import VideoForm from "@/app/components/VideoForm";

const ADMIN_EMAIL = "hiranidotcom@gmail.com";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideoId, setSelectedVideoId] = useState<string>("All");
  const [playingId, setPlayingId] = useState<string | null>(null);

  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
  }, []);

  useEffect(() => {
    const q = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setVideos(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VideoItem, "id">),
        }))
      );
    });
  }, []);

  const handleDeleteVideo = async (id: string) => {
    try {
      await deleteDoc(doc(db, "videos", id));
      if (selectedVideoId === id) setSelectedVideoId("All");
    } catch {
      alert("Only the admin can delete videos.");
    }
  };

  const validVideos = videos.filter(
    (v) => typeof v.videoId === "string" && v.videoId.trim().length === 11
  );

  const categoryVideos =
    filter === "All"
      ? validVideos
      : validVideos.filter((v) => v.category === filter);

  const filteredVideos = categoryVideos.filter((video) => {
    const matchesDropdown =
      selectedVideoId === "All" || video.id === selectedVideoId;
    const matchesSearch = video.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesDropdown && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-amber-800">
              Katha, Kirtan & Updates Archive
            </h1>
            <p className="text-stone-600">
              Spiritual discourses, devotional music, and community news
            </p>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-stone-500 hidden sm:inline">
                {user.email}
              </span>
              <button
                onClick={() => signOut(auth)}
                className="text-sm bg-stone-200 hover:bg-stone-300 text-stone-800 px-3 py-1.5 rounded-lg transition"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => signInWithPopup(auth, googleProvider)}
              className="text-sm bg-stone-800 hover:bg-stone-900 text-white px-4 py-2 rounded-lg transition"
            >
              Admin Sign In
            </button>
          )}
        </header>

        <VideoForm isAdmin={isAdmin} existingVideos={validVideos} />

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(["All", "Katha", "Kirtan", "News/Updates"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setFilter(tab);
                      setSelectedVideoId("All");
                    }}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                      filter === tab
                        ? "bg-amber-700 text-white"
                        : "bg-stone-200 text-stone-700 hover:bg-stone-300"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <span className="text-xs text-stone-500">
              Showing {filteredVideos.length} of {categoryVideos.length} videos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={selectedVideoId}
              onChange={(e) => setSelectedVideoId(e.target.value)}
              aria-label="Select a video from archive"
              className="border border-stone-300 rounded-lg px-4 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="All">
                -- Browse All {filter === "All" ? "" : `${filter} `}Videos ({categoryVideos.length}) --
              </option>
              {categoryVideos.map((v) => (
                <option key={v.id} value={v.id}>
                  [{v.category}] {v.title}
                </option>
              ))}
            </select>

            <div className="relative">
              <input
                type="text"
                placeholder="Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-stone-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredVideos.map((video, index) => (
            <VideoCard
              key={video.id}
              video={video}
              priorityLoad={index < 4}
              isPlaying={playingId === video.id}
              isAdmin={isAdmin}
              onPlay={setPlayingId}
              onDelete={handleDeleteVideo}
            />
          ))}
        </div>

        {filteredVideos.length === 0 && (
          <p className="text-center text-stone-500 py-8">
            No matching videos found.
          </p>
        )}
      </div>
    </main>
  );
}
