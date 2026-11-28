"use client";

import Image from "next/image";

export type Category = "Katha" | "Kirtan" | "News/Updates" | "Live Darshan";

export interface VideoItem {
    id: string;
    title: string;
    url: string;
    videoId: string;
    category: Category;
}

interface VideoCardProps {
    video: VideoItem;
    isPlaying: boolean;
    isAdmin: boolean;
    priorityLoad?: boolean;
    onPlay: (id: string) => void;
    onDelete: (id: string) => void;
}

const getThumbnailUrl = (id: string): string => {
    const host = ["img", "youtube", "com"].join(".");
    return `https://${host}/vi/${id.trim()}/hqdefault.jpg`;
};

const getEmbedUrl = (id: string): string => {
    const host = ["www", "youtube", "com"].join(".");
    return `https://${host}/embed/${id.trim()}?autoplay=1`;
};

export default function VideoCard({
    video,
    isPlaying,
    isAdmin,
    priorityLoad = false,
    onPlay,
    onDelete,
}: VideoCardProps) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden flex flex-col">
            <div className="aspect-video w-full bg-stone-900 relative">
                {isPlaying ? (
                    <iframe
                        className="w-full h-full"
                        src={getEmbedUrl(video.videoId)}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => onPlay(video.id)}
                        className="w-full h-full relative group block text-left"
                    >
                        <Image
                            src={getThumbnailUrl(video.videoId)}
                            alt={video.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            loading={priorityLoad ? "eager" : "lazy"}
                            fetchPriority={priorityLoad ? "high" : "auto"}
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition flex items-center justify-center">
                            <span className="w-14 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white text-lg shadow-lg group-hover:scale-105 transition">
                                ▶
                            </span>
                        </div>
                    </button>
                )}
            </div>

            <div className="p-4 flex items-start justify-between gap-2">
                <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-semibold text-amber-800 uppercase tracking-wide">
                            {video.category}
                        </span>
                        <span>•</span>
                        <a
                            href={video.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-amber-700 underline"
                        >
                            Open on YouTube ↗
                        </a>
                    </div>
                    <h2 className="font-semibold text-base line-clamp-2">
                        {video.title}
                    </h2>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => onDelete(video.id)}
                        className="text-stone-400 hover:text-red-600 text-sm px-2 py-1 shrink-0"
                        title="Delete video"
                    >
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}
