import React, { useEffect, useState, useCallback } from 'react';
import { Play, RefreshCw, Video, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';

interface ChannelVideo {
  videoId: string;
  title: string;
  publishedAt: string;
  updatedAt?: string;
  thumbnailUrl: string;
  embedUrl: string;
}

interface ChannelFeedResponse {
  channelId: string;
  channelHandle: string;
  channelTitle: string;
  videos: ChannelVideo[];
  fetchedAt: string;
}

const formatPublishedDate = (isoString: string): string => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const IndiansPowerYouTubeSection: React.FC = () => {
  const [feed, setFeed] = useState<ChannelFeedResponse | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadChannelFeed = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const path = forceRefresh
        ? '/api/indians-power/youtube-feed?refresh=1'
        : '/api/indians-power/youtube-feed';
      const response = await fetch(apiUrl(path), {
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) {
        const body = (await tryReadJsonResponse<{ error?: string }>(response)) || {};
        throw new Error(body.error || 'Unable to load channel videos right now.');
      }

      const data = await readJsonResponse<ChannelFeedResponse>(
        response,
        'Unable to load channel videos right now.'
      );
      setFeed(data);
      setSelectedVideoId((prev) => {
        if (prev && data.videos.some((v) => v.videoId === prev)) {
          return prev;
        }
        return data.videos[0]?.videoId ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load channel videos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadChannelFeed(false);
  }, [loadChannelFeed]);

  const videos = feed?.videos ?? [];
  const selectedIndex = videos.findIndex((v) => v.videoId === selectedVideoId);
  const activeVideo = selectedIndex >= 0 ? videos[selectedIndex] : videos[0] ?? null;

  const handleSelectVideo = (videoId: string) => {
    setSelectedVideoId(videoId);
    const playerEl = document.getElementById('indians-power-channel-player');
    if (playerEl) {
      playerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handlePrevVideo = () => {
    if (videos.length === 0) return;
    const prevIndex = selectedIndex > 0 ? selectedIndex - 1 : videos.length - 1;
    setSelectedVideoId(videos[prevIndex].videoId);
  };

  const handleNextVideo = () => {
    if (videos.length === 0) return;
    const nextIndex = selectedIndex >= 0 && selectedIndex < videos.length - 1 ? selectedIndex + 1 : 0;
    setSelectedVideoId(videos[nextIndex].videoId);
  };

  return (
    <section
      id="indians-power-channel-player"
      aria-label="INDIANS POWER Official Channel Videos"
      className="w-full max-w-5xl mx-auto space-y-5"
    >
      {/* Channel Videos Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-amber-400/25 rounded-2xl px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
              {feed?.channelTitle ? `${feed.channelTitle} · Official Videos` : 'INDIANS POWER · Official Channel Videos'}
            </h2>
            <p className="text-xs text-amber-300/80 font-medium">
              Uploaded Videos Only · @shalemrajkota ({videos.length} {videos.length === 1 ? 'video' : 'videos'})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadChannelFeed(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-300 text-xs font-semibold border border-amber-400/30 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Feed'}</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-slate-900/70 border border-amber-400/20 rounded-2xl p-8 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs sm:text-sm text-slate-300">Loading INDIANS POWER channel uploads...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-slate-900/80 border border-red-500/40 rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-7 h-7 text-red-400 mx-auto" />
          <p className="text-sm font-semibold text-white">Channel Feed Unavailable</p>
          <p className="text-xs text-slate-300">{error}</p>
          <button
            type="button"
            onClick={() => loadChannelFeed(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && videos.length === 0 && (
        <div className="bg-slate-900/70 border border-amber-400/20 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-300">No uploaded videos found for this channel yet.</p>
        </div>
      )}

      {/* Active Official Embedded Video Player */}
      {!loading && !error && activeVideo && (
        <div className="bg-slate-900/90 border border-amber-400/30 rounded-2xl overflow-hidden shadow-2xl">
          <div className="aspect-video w-full bg-black">
            <iframe
              key={activeVideo.videoId}
              src={`https://www.youtube.com/embed/${activeVideo.videoId}?rel=0&playsinline=1`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="w-full h-full border-0 block"
            />
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-amber-400/15">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600/25 border border-red-500/40 text-red-300 text-[10px] font-bold uppercase tracking-wider">
                  Now Playing
                </span>
                {activeVideo.publishedAt && (
                  <span className="text-xs text-slate-400">
                    {formatPublishedDate(activeVideo.publishedAt)}
                  </span>
                )}
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {activeVideo.title}
              </h3>
            </div>

            {videos.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevVideo}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextVideo}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Channel Uploaded Videos Grid (Strictly Same Channel Only) */}
      {!loading && !error && videos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300 px-1">
            All Channel Uploads ({videos.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((video, idx) => {
              const isSelected = activeVideo?.videoId === video.videoId;
              return (
                <button
                  key={video.videoId}
                  type="button"
                  onClick={() => handleSelectVideo(video.videoId)}
                  className={`text-left rounded-xl overflow-hidden border transition flex flex-col bg-slate-900/80 cursor-pointer group ${
                    isSelected
                      ? 'border-amber-400 ring-2 ring-amber-400/40 shadow-lg'
                      : 'border-slate-800 hover:border-amber-400/50'
                  }`}
                >
                  <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition flex items-center justify-center">
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-black/75 text-white group-hover:bg-red-600'
                        }`}
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-amber-300 border border-white/10">
                      #{idx + 1}
                    </span>
                    {isSelected && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                        Playing
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-2 group-hover:text-amber-300 transition">
                      {video.title}
                    </h4>
                    {video.publishedAt && (
                      <p className="text-[11px] text-slate-400">
                        Uploaded {formatPublishedDate(video.publishedAt)}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
