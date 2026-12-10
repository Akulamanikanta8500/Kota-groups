import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, Trash2, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { KectUploadedDocument } from '../../types/kectTypes';

export type PendingUploadDoc = Omit<KectUploadedDocument, 'id' | 'uploadedAt'>;

interface KectDocumentUploaderProps {
  photoDataUrl: string;
  onPhotoChange: (dataUrl: string, fileName?: string) => void;
  documents: PendingUploadDoc[];
  onDocumentsChange: (docs: PendingUploadDoc[]) => void;
  includeEducation?: boolean;
  identityLabel?: string;
}

export const KectDocumentUploader: React.FC<KectDocumentUploaderProps> = ({
  photoDataUrl,
  onPhotoChange,
  documents,
  onDocumentsChange,
  includeEducation = true,
  identityLabel = 'Aadhaar / Identity Proof'
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleOpenLiveCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live browser camera is unavailable on this device. Use "Mobile Camera / Photo File" below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        'Camera permission was denied or no webcam was detected. Please allow camera permission or upload a JPG/PNG photo.'
      );
    }
  };

  const handleCaptureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, 400, 480);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      onPhotoChange(dataUrl, 'live-camera-capture.jpg');
    }
    stopStream();
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(file);
    });

  const handlePhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    onPhotoChange(url, file.name);
  };

  const handleDocUpload = async (
    docType: KectUploadedDocument['docType'],
    label: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const newItems: PendingUploadDoc[] = [];
    for (const file of files) {
      const dataUrl = await readFileAsDataUrl(file);
      newItems.push({
        docType,
        label,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        dataUrl
      });
    }
    onDocumentsChange([...documents, ...newItems]);
    e.target.value = '';
  };

  const removeDocumentAt = (index: number) => {
    onDocumentsChange(documents.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 bg-black/30 p-4 rounded-xl border border-amber-900/40">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="relative shrink-0">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt="Applicant preview"
              className="w-24 h-28 object-cover rounded-xl border-2 border-amber-400 bg-black"
            />
          ) : (
            <div className="w-24 h-28 rounded-xl border-2 border-dashed border-amber-600/60 bg-black/40 flex flex-col items-center justify-center text-[10px] text-amber-300/70 p-2 text-center">
              <Camera className="w-5 h-5 mb-1 text-amber-400" />
              <span>Photo Required</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2.5">
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-amber-100">
              Applicant Photograph & Live Mobile Camera Capture
            </h4>
            <p className="text-[11px] text-amber-300/75">
              Supports JPG, PNG, or live camera snapshot. Camera permission is requested only when you tap Open Live Camera.
            </p>
          </div>

          {cameraOpen && (
            <div className="p-3 bg-black/70 rounded-xl border border-amber-500 max-w-xs space-y-2">
              <video ref={videoRef} autoPlay playsInline className="w-full h-44 object-cover rounded-lg" />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCaptureSnapshot}
                  className="flex-1 min-h-[40px] py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                >
                  Capture Photo
                </button>
                <button
                  type="button"
                  onClick={stopStream}
                  className="min-h-[40px] px-3 py-1.5 bg-stone-700 hover:bg-stone-600 text-amber-100 text-xs font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {cameraError && (
            <div className="text-[11px] text-amber-200 bg-amber-950/60 border border-amber-500/40 px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {!cameraOpen && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleOpenLiveCamera}
                className="min-h-[44px] px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Open Live Camera</span>
              </button>

              <label className="min-h-[44px] px-3.5 py-2 bg-black/50 border border-amber-500/40 hover:bg-white/5 text-amber-100 font-semibold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-4 h-4 text-amber-400" />
                <span>Upload Photo / Mobile Cam</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/*"
                  capture="user"
                  className="hidden"
                  onChange={handlePhotoFile}
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Document Upload Slots (PDF, JPG, PNG) */}
      <div className="border-t border-amber-900/40 pt-3 space-y-2.5">
        <h5 className="text-xs font-bold text-amber-200">
          Supporting Documents Vault (PDF, JPG & PNG · Protected Admin-Only Access)
        </h5>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <label className="min-h-[44px] px-3 py-2.5 bg-black/40 border border-amber-900/50 hover:border-amber-500/60 rounded-xl flex items-center gap-2 cursor-pointer text-amber-100">
            <Upload className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">{identityLabel}</span>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => handleDocUpload('identity', identityLabel, e)}
            />
          </label>

          <label className="min-h-[44px] px-3 py-2.5 bg-black/40 border border-amber-900/50 hover:border-amber-500/60 rounded-xl flex items-center gap-2 cursor-pointer text-amber-100">
            <Upload className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Address Proof (PDF/Img)</span>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => handleDocUpload('address', 'Address Proof', e)}
            />
          </label>

          {includeEducation && (
            <label className="min-h-[44px] px-3 py-2.5 bg-black/40 border border-amber-900/50 hover:border-amber-500/60 rounded-xl flex items-center gap-2 cursor-pointer text-amber-100">
              <Upload className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">Educational Certificate</span>
              <input
                type="file"
                accept=".pdf,image/jpeg,image/png"
                multiple
                className="hidden"
                onChange={(e) => handleDocUpload('education', 'Educational Certificate', e)}
              />
            </label>
          )}

          <label className="min-h-[44px] px-3 py-2.5 bg-black/40 border border-amber-900/50 hover:border-amber-500/60 rounded-xl flex items-center gap-2 cursor-pointer text-amber-100">
            <Upload className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">Other Supporting Docs (Multi)</span>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png"
              multiple
              className="hidden"
              onChange={(e) => handleDocUpload('supporting', 'Supporting Document', e)}
            />
          </label>
        </div>

        {documents.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {documents.map((doc, idx) => (
              <div
                key={`${doc.fileName}-${idx}`}
                className="flex items-center justify-between gap-3 bg-[#241208] px-3 py-2 rounded-lg border border-amber-900/40 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {doc.mimeType.startsWith('image/') ? (
                    <img
                      src={doc.dataUrl}
                      alt={doc.fileName}
                      className="w-8 h-8 rounded object-cover border border-amber-500/40 shrink-0"
                    />
                  ) : (
                    <FileText className="w-5 h-5 text-amber-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-amber-100 truncate">
                      {doc.label} · {doc.fileName}
                    </p>
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Ready for Encrypted Submission</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeDocumentAt(idx)}
                  className="min-h-[36px] px-2.5 py-1 bg-red-950/60 hover:bg-red-900 text-red-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
