import React, { useState, useEffect } from 'react';
import { MainNavTab } from '../MainNavbar';
import {
  Video,
  Camera,
  Play,
  Pause,
  Maximize2,
  Volume2,
  VolumeX,
  RefreshCw,
  MapPin,
  ShieldCheck,
  Radio,
  Eye,
  Grid,
  Square
} from 'lucide-react';

interface OfficeLiveViewProps {
  onSelectTab: (tab: MainNavTab) => void;
  onOpenAdmin: () => void;
}

interface CameraFeed {
  id: string;
  name: string;
  location: string;
  state: string;
  type: 'office' | 'project_site';
  status: 'LIVE' | 'RECORDED ARCHIVE';
  fps: number;
  resolution: string;
  poster: string;
}

export const OfficeLiveView: React.FC<OfficeLiveViewProps> = () => {
  const [activeCamId, setActiveCamId] = useState<string>('cam-01');
  const [isLivePlaying, setIsLivePlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const [snapshotTaken, setSnapshotTaken] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-IN'));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-IN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const cameras: CameraFeed[] = [
    {
      id: 'cam-01',
      name: 'Central Operations Room - Main Dispatch',
      location: 'Visakhapatnam HQ',
      state: 'Andhra Pradesh',
      type: 'office',
      status: 'LIVE',
      fps: 30,
      resolution: '1080p FHD',
      poster: '/assets/tiles/kota_group_banner.jpg'
    },
    {
      id: 'cam-02',
      name: 'Regional Coordination Centre',
      location: 'Vijayawada Regional Office',
      state: 'Andhra Pradesh',
      type: 'office',
      status: 'LIVE',
      fps: 25,
      resolution: '1080p FHD',
      poster: '/assets/tiles/kota_travel_agency.jpg'
    },
    {
      id: 'cam-03',
      name: 'Victoria Global School Campus Site Cam',
      location: 'Chittoor Gram Panchayat Site',
      state: 'Andhra Pradesh',
      type: 'project_site',
      status: 'LIVE',
      fps: 30,
      resolution: '2K QHD',
      poster: '/assets/tiles/victoria_global_educational_society.jpg'
    },
    {
      id: 'cam-04',
      name: 'Srikakulam Mini Store Distribution Hub',
      location: 'Srikakulam District Centre',
      state: 'Andhra Pradesh',
      type: 'project_site',
      status: 'LIVE',
      fps: 25,
      resolution: '1080p FHD',
      poster: '/assets/aistudio/arian__2__2c1c8765.jpeg'
    },
    {
      id: 'cam-05',
      name: 'Siona Pharmacy Distribution Depot',
      location: 'Visakhapatnam Logistics Hub',
      state: 'Andhra Pradesh',
      type: 'office',
      status: 'LIVE',
      fps: 30,
      resolution: '1080p FHD',
      poster: '/assets/tiles/siona_pharmacy.jpg'
    },
    {
      id: 'cam-06',
      name: 'East Godavari Mini Store Prototype Hub',
      location: 'Rajahmundry Mandal Centre',
      state: 'Andhra Pradesh',
      type: 'project_site',
      status: 'LIVE',
      fps: 25,
      resolution: '720p HD',
      poster: '/assets/aistudio/arian__2__2c1c8765.jpeg'
    }
  ];

  const currentCam = cameras.find((c) => c.id === activeCamId) || cameras[0];

  const handleCaptureSnapshot = () => {
    setSnapshotTaken(true);
    setTimeout(() => setSnapshotTaken(false), 2500);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Title */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-bold border border-red-200">
          <Radio className="w-4 h-4 text-red-600 animate-pulse" />
          <span>Real-Time Operational Transparency</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
          Office & Projects Live Surveillance
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          In keeping with Sri Kota Narasimha Murthy’s strict transparency mandate, authorized live video camera feeds monitor central operations, district coordination rooms, and grassroots project sites 24/7.
        </p>
      </div>

      {/* Mode Controls: Single Cam vs Multi-Grid */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Active Camera:
          </span>
          <span className="text-xs font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">
            {currentCam.name} ({currentCam.location})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('single')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'single'
                ? 'bg-[#0a192f] text-[#fbbf24]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span>Single Main View</span>
          </button>

          <button
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#0a192f] text-[#fbbf24]'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Multi-Cam Grid (6)</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SINGLE VIEW MODE
          ===================================================================== */}
      {viewMode === 'single' && (
        <div className="space-y-6">
          {/* Main Video Stream Container */}
          <div className="relative w-full aspect-16/9 max-h-[580px] bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800 shadow-2xl">
            {/* Poster / Live Stream Simulation */}
            <img
              src={currentCam.poster}
              alt={currentCam.name}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                isLivePlaying ? 'opacity-90' : 'opacity-40'
              }`}
            />

            {/* Live Camera Watermark & HUD */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-red-600/90 text-white text-xs font-black px-3 py-1 rounded-md shadow-md">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>LIVE FEED</span>
              </div>
              <div className="bg-black/75 backdrop-blur-xs text-white text-xs font-mono px-3 py-1 rounded-md border border-white/20">
                {currentCam.id.toUpperCase()} · {currentCam.resolution} · {currentCam.fps} FPS
              </div>
            </div>

            <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-xs text-white text-xs font-mono px-3 py-1 rounded-md border border-white/20">
              IST: {currentTime}
            </div>

            <div className="absolute bottom-4 left-4 bg-black/75 backdrop-blur-xs text-white text-xs px-3.5 py-1.5 rounded-lg border border-white/20 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#fbbf24]" />
              <span className="font-bold">{currentCam.name}</span>
              <span className="text-slate-400">· {currentCam.location}, {currentCam.state}</span>
            </div>

            {/* Stream On-Screen Controls */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2">
              <button
                onClick={() => setIsLivePlaying(!isLivePlaying)}
                className="p-2 rounded-lg bg-black/80 hover:bg-black text-white cursor-pointer"
                title={isLivePlaying ? 'Pause Stream' : 'Play Stream'}
              >
                {isLivePlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-lg bg-black/80 hover:bg-black text-white cursor-pointer"
                title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={handleCaptureSnapshot}
                className="p-2 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-slate-950 font-bold cursor-pointer"
                title="Capture Verification Snapshot"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Snapshot Toast */}
            {snapshotTaken && (
              <div className="absolute inset-0 bg-white/20 backdrop-blur-xs flex items-center justify-center animate-in fade-in">
                <div className="bg-slate-950 text-white px-5 py-3 rounded-xl border border-emerald-400 shadow-2xl flex items-center gap-2 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Snapshot captured & logged into central transparency registry!</span>
                </div>
              </div>
            )}
          </div>

          {/* Camera Selector Buttons */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Switch Live Feed Location:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cameras.map((cam) => {
                const isSelected = cam.id === activeCamId;
                return (
                  <button
                    key={cam.id}
                    onClick={() => setActiveCamId(cam.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#0a192f] text-white border-[#d97706] shadow-md ring-2 ring-[#fbbf24]/50'
                        : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="space-y-0.5 truncate pr-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        <span className={`text-[10px] font-bold uppercase ${isSelected ? 'text-[#fbbf24]' : 'text-slate-500'}`}>
                          {cam.id.toUpperCase()} · {cam.type === 'office' ? 'Office Cam' : 'Project Site'}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-xs truncate">{cam.name}</h4>
                      <p className={`text-[11px] truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {cam.location}
                      </p>
                    </div>

                    <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-[#122e4d] text-[#fbbf24]' : 'bg-slate-100 text-slate-600'}`}>
                      <Video className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MULTI-GRID VIEW MODE (6 CAMERAS SIMULTANEOUSLY)
          ===================================================================== */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cameras.map((cam) => (
            <div
              key={cam.id}
              onClick={() => {
                setActiveCamId(cam.id);
                setViewMode('single');
              }}
              className="bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-md cursor-pointer hover:border-[#fbbf24] transition-all group"
            >
              <div className="relative aspect-16/9 bg-slate-900">
                <img
                  src={cam.poster}
                  alt={cam.name}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  <span>LIVE</span>
                </div>
                <div className="absolute bottom-2 left-2 right-2 bg-black/80 px-2 py-1 rounded text-[10px] text-white truncate">
                  {cam.name} · {cam.location}
                </div>
              </div>
              <div className="p-2.5 bg-slate-900 flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold text-white text-[11px] truncate">{cam.id.toUpperCase()}</span>
                <span className="text-[10px] text-[#fbbf24]">Click to Expand →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Public Transparency Protocol Notice */}
      <div className="bg-amber-50 rounded-2xl border-2 border-amber-300 p-6 flex flex-col md:flex-row items-center gap-5 text-amber-950">
        <div className="p-3 bg-amber-500 text-slate-950 rounded-xl shrink-0">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="space-y-1 text-xs leading-relaxed text-center md:text-left">
          <h4 className="font-black text-sm text-slate-900">Public Transparency & Zero-Diversion Protocol</h4>
          <p>
            Kota Group India adheres to total financial and operational transparency across all commercial circles. Video streams from branch hubs and construction sites are permanently archived to authenticate material deliveries, monitor safety standards, and ensure prompt service execution nationwide.
          </p>
        </div>
      </div>
    </div>
  );
};
