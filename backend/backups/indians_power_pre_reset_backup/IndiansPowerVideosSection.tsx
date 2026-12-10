import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, RefreshCw, Tv, RotateCcw, SkipForward, AlertCircle, Film } from 'lucide-react';

interface ChannelVideo {
  videoId: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
}

interface FeedResponse {
  channelId: string;
  channelTitle: string;
  syncedAt: string;
  videos: ChannelVideo[];
  error?: string;
}

function formatPublishedDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export const IndiansPowerVideosSection: React.FC = () => {
  const [videos, setVideos] = useState<ChannelVideo[]>([]);
  const [channelTitle, setChannelTitle] = useState('Indians power');
  const [syncedAt, setSyncedAt] = useState<string>('');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [autoplaySelected, setAutoplaySelected] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [videoEnded, setVideoEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const playerSectionRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const lastSyncMsRef = useRef<number>(0);

  const fetchChannelVideos = useCallback(async (mode: 'initial' | 'manual' | 'silent' = 'initial') => {
    if (mode === 'manual') {
      setRefreshing(true);
    } else if (mode === 'initial') {
      setLoading(true);
    }
    if (mode !== 'silent') {
      setErrorMsg(null);
    }

    try {
      const resp = await fetch(`/api/indians-power/videos${mode === 'manual' ? '?refresh=1' : ''}`, {
        cache: 'no-store'
      });
      const data: FeedResponse = await resp.json();
      if (!resp.ok && (!data.videos || data.videos.length === 0)) {
        throw new Error(data.error || 'Could not load channel videos.');
      }

      const fetchedVideos = Array.isArray(data.videos) ? data.videos : [];
      setVideos(fetchedVideos);
      if (data.channelTitle) setChannelTitle(data.channelTitle);
      if (data.syncedAt) setSyncedAt(data.syncedAt);
      lastSyncMsRef.current = Date.now();

      setSelectedVideoId((prev) => {
        if (prev && fetchedVideos.some((v) => v.videoId === prev)) {
          return prev;
        }
        return fetchedVideos[0]?.videoId ?? null;
      });
    } catch (err) {
      if (mode !== 'silent') {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load channel videos right now.');
      }
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'manual') setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchChannelVideos('initial');

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchChannelVideos('silent');
      }
    }, 2 * 60 * 1000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncMsRef.current > 60 * 1000) {
        fetchChannelVideos('silent');
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchChannelVideos]);

  // Listen to YouTube IFrame Player state events so end-of-video shows an in-app channel replay/next overlay
  useEffect(() => {
    const handlePlayerMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube-nocookie.com' &&
        event.origin !== 'https://www.youtube.com'
      ) {
        return;
      }
      try {
        const parsed = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (parsed?.event === 'onStateChange') {
          if (parsed.info === 0) {
            setVideoEnded(true);
          } else if (parsed.info === 1) {
            setVideoEnded(false);
          }
        }
      } catch {
        // Ignore non-JSON postMessage payloads
      }
    };

    window.addEventListener('message', handlePlayerMessage);
    return () => window.removeEventListener('message', handlePlayerMessage);
  }, []);

  const activeVideo = useMemo(
    () => videos.find((v) => v.videoId === selectedVideoId) || videos[0] || null,
    [videos, selectedVideoId]
  );

  const activeIndex = useMemo(
    () => (activeVideo ? videos.findIndex((v) => v.videoId === activeVideo.videoId) : -1),
    [videos, activeVideo]
  );

  const nextVideo =
    videos.length > 1 && activeIndex >= 0
      ? videos[(activeIndex + 1) % videos.length]
      : null;

  const embedUrl = useMemo(() => {
    if (!activeVideo) return '';
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      iv_load_policy: '3',
      cc_load_policy: '0',
      playsinline: '1',
      enablejsapi: '1',
      fs: '1'
    });
    if (autoplaySelected) {
      params.set('autoplay', '1');
    }
    if (
      typeof window !== 'undefined' &&
      window.location.origin &&
      window.location.origin !== 'null' &&
      /^https?:\/\/.+/i.test(window.location.origin)
    ) {
      params.set('origin', window.location.origin);
    }
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.videoId)}?${params.toString()}`;
  }, [activeVideo, autoplaySelected]);

  const handleSelectVideo = (videoId: string) => {
    setSelectedVideoId(videoId);
    setAutoplaySelected(true);
    setVideoEnded(false);
    setReplayNonce((n) => n + 1);
    playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleReplay = () => {
    setVideoEnded(false);
    setAutoplaySelected(true);
    setReplayNonce((n) => n + 1);
  };

  const handleIframeLoad = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
        'https://www.youtube-nocookie.com'
      );
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
        'https://www.youtube-nocookie.com'
      );
    } catch {
      // Safe fallback when cross-origin frame handshake is restricted
    }
  };

  return (
    <section
      id="indians-power-videos"
      aria-labelledby="indians-power-videos-heading"
      className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8"
    >
      {/* Clean In-App Video Player Container */}
      <div
        ref={playerSectionRef}
        className="bg-slate-950 text-white border border-red-900/50 rounded-2xl shadow-xl overflow-hidden"
      >
        {/* Header Bar */}
        <div className="px-5 sm:px-8 py-5 border-b border-slate-800/90 bg-gradient-to-r from-slate-950 via-red-950/60 to-slate-950 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-400 flex items-center gap-2">
              <Tv className="w-3.5 h-3.5" />
              <span>INDIANS POWER · Official Channel Broadcast</span>
            </div>
            <h2
              id="indians-power-videos-heading"
              className="text-xl sm:text-3xl font-bold tracking-tight text-white font-serif-title"
            >
              {channelTitle} — Official Video Gallery
            </h2>
          </div>

          <button
            type="button"
            onClick={() => fetchChannelVideos('manual')}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-600 disabled:opacity-60 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Updating...' : 'Sync Latest Videos'}</span>
          </button>
        </div>

        {/* Player Stage */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-5">
          {loading ? (
            <div className="aspect-video w-full rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center gap-3 text-slate-300">
              <RefreshCw className="w-8 h-8 text-red-500 animate-spin" />
              <p className="text-xs sm:text-sm font-medium">
                Loading latest videos from the official Indians Power channel...
              </p>
            </div>
          ) : errorMsg && videos.length === 0 ? (
            <div className="aspect-video w-full rounded-xl bg-slate-900 border border-slate-800 p-6 flex flex-col items-center justify-center text-center gap-3">
              <AlertCircle className="w-9 h-9 text-red-400" />
              <p className="text-sm font-semibold text-white">
                Unable to load channel videos right now.
              </p>
              <p className="text-xs text-slate-400 max-w-md">{errorMsg}</p>
              <button
                type="button"
                onClick={() => fetchChannelVideos('manual')}
                className="mt-1 px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Retry Loading Videos
              </button>
            </div>
          ) : activeVideo ? (
            <>
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800 shadow-2xl">
                <iframe
                  ref={iframeRef}
                  key={`${activeVideo.videoId}-${replayNonce}`}
                  src={embedUrl}
                  title={activeVideo.title}
                  onLoad={handleIframeLoad}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                  className="w-full h-full border-0"
                />

                {/* In-App End-of-Video Overlay to keep viewers cleanly inside Indians Power */}
                {videoEnded && (
                  <div className="absolute inset-0 z-20 bg-slate-950/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center gap-4">
                    <div className="text-xs font-bold uppercase tracking-[0.18em] text-red-400">
                      Indians Power Official Broadcast
                    </div>
                    <h3 className="text-lg sm:text-2xl font-bold text-white font-serif-title max-w-xl">
                      {activeVideo.title}
                    </h3>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleReplay}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-950 hover:bg-slate-200 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Replay Video</span>
                      </button>
                      {nextVideo && (
                        <button
                          type="button"
                          onClick={() => handleSelectVideo(nextVideo.videoId)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-700 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          <span>Play Next Channel Video</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Active Video Metadata (Clean, No Comments, No External Links) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-red-400">
                    Now Playing · {channelTitle}
                    {activeVideo.publishedAt ? ` · ${formatPublishedDate(activeVideo.publishedAt)}` : ''}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white font-serif-title leading-snug">
                    {activeVideo.title}
                  </h3>
                </div>

                {nextVideo && (
                  <button
                    type="button"
                    onClick={() => handleSelectVideo(nextVideo.videoId)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    <SkipForward className="w-3.5 h-3.5 text-red-400" />
                    <span>Next Video</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="aspect-video w-full rounded-xl bg-slate-900 border border-slate-800 p-6 flex flex-col items-center justify-center text-center gap-2 text-slate-400">
              <Film className="w-8 h-8 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">
                No videos are published on this channel yet.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Responsive Channel Video Gallery Grid (Thumbnails + Titles Only) */}
      {videos.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-700">
                Exclusive Channel Feed · {videos.length} Video{videos.length === 1 ? '' : 's'}
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif-title mt-0.5">
                All Videos from {channelTitle}
              </h3>
            </div>
            {syncedAt && (
              <span className="text-[11px] text-slate-500 font-medium">
                Last synced: {formatPublishedDate(syncedAt)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {videos.map((video) => {
              const isPlaying = activeVideo?.videoId === video.videoId;
              return (
                <button
                  key={video.videoId}
                  type="button"
                  onClick={() => handleSelectVideo(video.videoId)}
                  className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer flex flex-col bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 ${
                    isPlaying
                      ? 'border-red-600 ring-2 ring-red-600/20 shadow-md'
                      : 'border-slate-200 hover:border-red-300 hover:shadow-md'
                  }`}
                >
                  <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div
                      className={`absolute inset-0 flex items-center justify-center transition-colors ${
                        isPlaying ? 'bg-black/35' : 'bg-black/20 group-hover:bg-black/35'
                      }`}
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                          isPlaying ? 'bg-red-600 text-white' : 'bg-white/95 text-red-700'
                        }`}
                      >
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    {isPlaying && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                        Playing Now
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-red-700 transition-colors">
                      {video.title}
                    </h4>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <span>{channelTitle}</span>
                      {video.publishedAt && <span>{formatPublishedDate(video.publishedAt)}</span>}
                    </div>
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
