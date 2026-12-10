import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Send,
  Paperclip,
  Download,
  Phone,
  PhoneOff,
  PhoneIncoming,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Flag,
  Ban,
  ShieldAlert,
  UserCheck,
  Radio,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import {
  TechWingChatMessage,
  TechWingChatSession,
  TechWingDirectoryParticipant
} from './technicalWingTypes';
import { apiUrl } from '../../../utils/apiConfig';
import { readJsonResponse, tryReadJsonResponse } from '../../../utils/safeJson';

interface TechnicalWingLiveChatCallProps {
  session: TechWingChatSession;
  adminToken?: string;
  onDisconnect: () => void;
  onPresenceChange?: () => void;
  onNewTicketEvent?: () => void;
}

type CallPhase = 'idle' | 'outgoing' | 'incoming' | 'active';

interface CallState {
  phase: CallPhase;
  peerId: string;
  peerName: string;
  callType: 'audio' | 'video';
}

const ALLOWED_EXTENSIONS = new Set(['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx', 'txt']);

export const TechnicalWingLiveChatCall: React.FC<TechnicalWingLiveChatCallProps> = ({
  session,
  adminToken,
  onDisconnect,
  onPresenceChange,
  onNewTicketEvent
}) => {
  const isStaffOrAdmin = session.roleType === 'main_admin' || session.roleType === 'tech_support_staff';

  const [wsConnected, setWsConnected] = useState(false);
  const [directory, setDirectory] = useState<TechWingDirectoryParticipant[]>([]);
  const [selectedPeerId, setSelectedPeerId] = useState<string>(isStaffOrAdmin ? '' : 'MAIN-ADMIN-HO');
  const [messages, setMessages] = useState<TechWingChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Report modal state
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  // WebRTC call state
  const [callState, setCallState] = useState<CallState>({
    phase: 'idle',
    peerId: '',
    peerName: '',
    callType: 'audio'
  });
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const callStateRef = useRef<CallState>(callState);

  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  const authHeaders = useMemo(
    () => ({
      'X-Kect-Chat-Token': session.chatToken
    }),
    [session.chatToken]
  );

  const fetchDirectory = useCallback(async () => {
    try {
      const resp = await fetch(apiUrl('/api/kect/chat/directory?scope=tech_wing'), {
        headers: authHeaders
      });
      if (!resp.ok) return;
      const body = await tryReadJsonResponse<{ participants?: TechWingDirectoryParticipant[] }>(resp);
      if (!body) return;
      const list: TechWingDirectoryParticipant[] = body.participants || [];
      setDirectory(list);
      if (!selectedPeerId) {
        if (isStaffOrAdmin) {
          const firstGuest = list.find((p) => p.roleType === 'public_tech_guest');
          if (firstGuest) setSelectedPeerId(firstGuest.participantId);
        } else {
          const firstOnlineStaff = list.find((p) => p.online) || list[0];
          if (firstOnlineStaff) setSelectedPeerId(firstOnlineStaff.participantId);
        }
      }
    } catch {
      // ignore transient poll error
    }
  }, [authHeaders, isStaffOrAdmin, selectedPeerId]);

  const fetchMessages = useCallback(async () => {
    try {
      const resp = await fetch(apiUrl('/api/kect/chat/messages?channelType=tech_support_private'), {
        headers: authHeaders
      });
      if (!resp.ok) return;
      const body = await tryReadJsonResponse<{ messages?: TechWingChatMessage[] }>(resp);
      if (body) setMessages(body.messages || []);
    } catch {
      // ignore
    }
  }, [authHeaders]);

  const cleanupCallMedia = useCallback(() => {
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // ignore
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    remoteStreamRef.current = null;
    pendingIceRef.current = [];
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    setMicMuted(false);
    setCamOff(false);
    setCallState({ phase: 'idle', peerId: '', peerName: '', callType: 'audio' });
  }, []);

  const sendWsSignal = useCallback((type: string, payload: Record<string, any>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  const createPeerConnection = useCallback(
    (peerId: string) => {
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      pcRef.current = pc;

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;

      pc.ontrack = (event) => {
        event.streams[0]?.getTracks().forEach((t) => remoteStream.addTrack(t));
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = remoteStream;
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendWsSignal('webrtc:ice', {
            targetParticipantId: peerId,
            candidate: event.candidate.toJSON()
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          cleanupCallMedia();
        }
      };

      return pc;
    },
    [cleanupCallMedia, sendWsSignal]
  );

  // Connect WebSocket to EXISTING /ws/kect-chat
  useEffect(() => {
    let closedByEffect = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (closedByEffect) return;
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const url = `${proto}://${window.location.host}/ws/kect-chat?chatToken=${encodeURIComponent(
        session.chatToken
      )}&testDb=0`;

      const sock = new WebSocket(url);
      wsRef.current = sock;

      sock.onopen = () => {
        if (!closedByEffect) {
          setWsConnected(true);
          fetchDirectory();
          fetchMessages();
          onPresenceChange?.();
        }
      };

      sock.onmessage = async (evt) => {
        try {
          const frame = JSON.parse(evt.data);
          if (!frame || !frame.type) return;

          if (frame.type === 'ws:message' && frame.payload) {
            const msg: TechWingChatMessage = frame.payload;
            if (msg.channelType !== 'tech_support_private') return;
            setMessages((prev) =>
              prev.some((m) => m.id === msg.id) ? prev.map((m) => (m.id === msg.id ? msg : m)) : [...prev, msg]
            );
            if (!selectedPeerId && isStaffOrAdmin && msg.senderId.startsWith('TECH-GUEST-')) {
              setSelectedPeerId(msg.senderId);
              fetchDirectory();
            }
          } else if (frame.type === 'ws:read' && frame.payload) {
            const { messageId, readBy } = frame.payload;
            setMessages((prev) =>
              prev.map((m) => (m.id === messageId ? { ...m, readBy, deliveryStatus: 'Read' } : m))
            );
          } else if (frame.type === 'ws:presence' && frame.payload) {
            const { participantId, online } = frame.payload;
            setDirectory((prev) => {
              const exists = prev.some((p) => p.participantId === participantId);
              if (!exists && online) {
                fetchDirectory();
                return prev;
              }
              return prev.map((p) => (p.participantId === participantId ? { ...p, online } : p));
            });
            onPresenceChange?.();
          } else if (frame.type === 'ws:tech_ticket') {
            onNewTicketEvent?.();
          } else if (frame.type === 'webrtc:call-invite' && frame.payload) {
            const { fromId, fromName, callType } = frame.payload;
            if (callStateRef.current.phase !== 'idle') {
              sendWsSignal('webrtc:call-reject', {
                targetParticipantId: fromId,
                reason: 'busy'
              });
              return;
            }
            setCallState({
              phase: 'incoming',
              peerId: fromId,
              peerName: fromName || fromId,
              callType: callType === 'video' ? 'video' : 'audio'
            });
          } else if (frame.type === 'webrtc:call-accept' && frame.payload) {
            const { fromId, callType } = frame.payload;
            const current = callStateRef.current;
            if (current.phase !== 'outgoing' || current.peerId !== fromId) return;
            setCallState((prev) => ({ ...prev, phase: 'active' }));
            const pc = createPeerConnection(fromId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendWsSignal('webrtc:offer', {
              targetParticipantId: fromId,
              sdp: offer,
              callType: callType || current.callType
            });
          } else if (frame.type === 'webrtc:call-reject' && frame.payload) {
            const { reason } = frame.payload;
            cleanupCallMedia();
            setStatusNote(
              reason === 'busy'
                ? 'Recipient is currently on another call.'
                : 'Call was declined by the recipient.'
            );
          } else if (frame.type === 'webrtc:offer' && frame.payload) {
            const { fromId, sdp } = frame.payload;
            const pc = pcRef.current || createPeerConnection(fromId);
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
            for (const cand of pendingIceRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            }
            pendingIceRef.current = [];
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendWsSignal('webrtc:answer', {
              targetParticipantId: fromId,
              sdp: answer
            });
          } else if (frame.type === 'webrtc:answer' && frame.payload) {
            const pc = pcRef.current;
            if (pc) {
              await pc.setRemoteDescription(new RTCSessionDescription(frame.payload.sdp));
              for (const cand of pendingIceRef.current) {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              }
              pendingIceRef.current = [];
            }
          } else if (frame.type === 'webrtc:ice' && frame.payload?.candidate) {
            const pc = pcRef.current;
            if (pc && pc.remoteDescription) {
              await pc.addIceCandidate(new RTCIceCandidate(frame.payload.candidate));
            } else {
              pendingIceRef.current.push(frame.payload.candidate);
            }
          } else if (frame.type === 'webrtc:hangup') {
            cleanupCallMedia();
            setStatusNote('Call ended.');
          }
        } catch {
          // ignore malformed frames
        }
      };

      sock.onclose = (ev) => {
        setWsConnected(false);
        onPresenceChange?.();
        if (ev.code === 4003) {
          closedByEffect = true;
          setErrorMsg('Access restricted by Technical Support Administration.');
          return;
        }
        if (!closedByEffect) {
          reconnectTimer = setTimeout(connect, 2500);
        }
      };

      sock.onerror = () => {
        setWsConnected(false);
      };
    };

    connect();

    return () => {
      closedByEffect = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      cleanupCallMedia();
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [
    session.chatToken,
    fetchDirectory,
    fetchMessages,
    onPresenceChange,
    onNewTicketEvent,
    createPeerConnection,
    cleanupCallMedia,
    sendWsSignal,
    isStaffOrAdmin,
    selectedPeerId
  ]);

  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    if (remoteVideoRef.current && remoteStreamRef.current) {
      remoteVideoRef.current.srcObject = remoteStreamRef.current;
    }
    if (remoteAudioRef.current && remoteStreamRef.current) {
      remoteAudioRef.current.srcObject = remoteStreamRef.current;
    }
  }, [callState.phase]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedPeerId]);

  const peerList = useMemo(() => {
    if (isStaffOrAdmin) {
      return directory.filter((p) => p.participantId !== session.participantId);
    }
    return directory.filter((p) => p.roleType === 'main_admin' || p.roleType === 'tech_support_staff');
  }, [directory, isStaffOrAdmin, session.participantId]);

  const activePeer = useMemo(
    () => peerList.find((p) => p.participantId === selectedPeerId) || null,
    [peerList, selectedPeerId]
  );

  const visibleMessages = useMemo(() => {
    return messages.filter((m) => {
      if (!selectedPeerId) return true;
      if (isStaffOrAdmin) {
        if (selectedPeerId.startsWith('TECH-GUEST-')) {
          return m.senderId === selectedPeerId || m.recipientId === selectedPeerId;
        }
        return (
          (m.senderId === session.participantId && m.recipientId === selectedPeerId) ||
          (m.senderId === selectedPeerId && m.recipientId === session.participantId)
        );
      }
      if (selectedPeerId === 'MAIN-ADMIN-HO') {
        return m.senderId === session.participantId || m.recipientId === session.participantId;
      }
      return (
        (m.senderId === session.participantId &&
          (m.recipientId === selectedPeerId || m.recipientId === 'TECH-SUPPORT-DESK')) ||
        (m.senderId === selectedPeerId && m.recipientId === session.participantId)
      );
    });
  }, [messages, selectedPeerId, isStaffOrAdmin, session.participantId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setErrorMsg(null);
    setSending(true);
    try {
      const targetId = selectedPeerId || (isStaffOrAdmin ? '' : 'TECH-SUPPORT-DESK');
      if (!targetId) {
        throw new Error('Select a user or support contact to message.');
      }
      const resp = await fetch('/api/kect/chat/messages', {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          channelId: `tech-wing-${targetId}`,
          channelType: 'tech_support_private',
          level: 'national',
          recipientId: targetId,
          content: draft.trim(),
          mediaKind: 'text'
        })
      });
      const body = await readJsonResponse(resp, 'Failed to send message.');
      if (!resp.ok) throw new Error(body.error || 'Failed to send message.');
      setMessages((prev) =>
        prev.some((m) => m.id === body.message.id) ? prev : [...prev, body.message]
      );
      setDraft('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      setErrorMsg(`Unsupported file format ".${ext}". Allowed: PDF, JPG, JPEG, PNG, WEBP, DOC, DOCX, TXT.`);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File exceeds 10MB upload limit.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const uploadResp = await fetch(apiUrl('/api/kect/chat/files'), {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          dataUrl
        })
      });
      const uploadBody = await readJsonResponse(uploadResp, 'File upload failed.');
      if (!uploadResp.ok) throw new Error(uploadBody.error || 'File upload failed.');

      const targetId = selectedPeerId || 'TECH-SUPPORT-DESK';
      const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
      const msgResp = await fetch(apiUrl('/api/kect/chat/messages'), {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          channelId: `tech-wing-${targetId}`,
          channelType: 'tech_support_private',
          level: 'national',
          recipientId: targetId,
          content: `Shared file: ${file.name}`,
          mediaKind: isImage ? 'image' : 'document',
          attachmentId: uploadBody.file.id
        })
      });
      const msgBody = await readJsonResponse(msgResp, 'Failed to send file message.');
      if (!msgResp.ok) throw new Error(msgBody.error || 'Failed to send file message.');
      setMessages((prev) =>
        prev.some((m) => m.id === msgBody.message.id) ? prev : [...prev, msgBody.message]
      );
      setStatusNote(`Uploaded "${file.name}" securely.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'File upload error.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadAttachment = async (fileId: string, fallbackName: string) => {
    setErrorMsg(null);
    try {
      const resp = await fetch(apiUrl(`/api/kect/chat/files/${encodeURIComponent(fileId)}`), {
        headers: authHeaders
      });
      const body = await readJsonResponse(resp, 'Download failed.');
      if (!resp.ok) throw new Error(body.error || 'Download failed.');
      const a = document.createElement('a');
      a.href = body.dataUrl;
      a.download = body.fileName || fallbackName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to download attachment.');
    }
  };

  const handleStartCall = async (callType: 'audio' | 'video') => {
    setErrorMsg(null);
    setStatusNote(null);
    if (!activePeer) {
      setErrorMsg('Select a recipient before placing a call.');
      return;
    }
    if (!activePeer.online) {
      setErrorMsg(`${activePeer.fullName} is currently offline. Please submit a Support Request Ticket or leave a message.`);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Audio/Video calling requires a modern browser with microphone/camera access.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === 'video'
      });
      localStreamRef.current = stream;
      setCallState({
        phase: 'outgoing',
        peerId: activePeer.participantId,
        peerName: activePeer.fullName,
        callType
      });
      sendWsSignal('webrtc:call-invite', {
        targetParticipantId: activePeer.participantId,
        callType
      });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg('Microphone/Camera permission was denied by your browser. Please allow access to place calls.');
      } else if (name === 'NotFoundError') {
        setErrorMsg('No working microphone or camera device was detected.');
      } else {
        setErrorMsg('Could not initialize audio/video hardware for call.');
      }
    }
  };

  const handleAcceptIncomingCall = async () => {
    setErrorMsg(null);
    const current = callStateRef.current;
    if (current.phase !== 'incoming') return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: current.callType === 'video'
      });
      localStreamRef.current = stream;
      setCallState((prev) => ({ ...prev, phase: 'active' }));
      createPeerConnection(current.peerId);
      sendWsSignal('webrtc:call-accept', {
        targetParticipantId: current.peerId,
        callType: current.callType
      });
    } catch (err) {
      sendWsSignal('webrtc:call-reject', {
        targetParticipantId: current.peerId,
        reason: 'media_denied'
      });
      cleanupCallMedia();
      setErrorMsg(
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Microphone/Camera permission denied. Call could not be answered.'
          : 'Unable to access microphone/camera to answer the call.'
      );
    }
  };

  const handleRejectIncomingCall = () => {
    const current = callStateRef.current;
    if (current.phase === 'incoming') {
      sendWsSignal('webrtc:call-reject', {
        targetParticipantId: current.peerId,
        reason: 'declined'
      });
    }
    cleanupCallMedia();
  };

  const handleEndCall = () => {
    const current = callStateRef.current;
    if (current.peerId) {
      sendWsSignal('webrtc:hangup', {
        targetParticipantId: current.peerId
      });
    }
    cleanupCallMedia();
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const nextMuted = !micMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setMicMuted(nextMuted);
  };

  const toggleCamera = () => {
    if (!localStreamRef.current) return;
    const nextOff = !camOff;
    localStreamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !nextOff;
    });
    setCamOff(nextOff);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setReportBusy(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = {
        ...authHeaders,
        'Content-Type': 'application/json'
      };
      if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
      const resp = await fetch(apiUrl('/api/tech-wing/reports'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          reportedParticipantId: activePeer?.participantId || null,
          reason: reportReason.trim(),
          details: reportDetails.trim()
        })
      });
      const body = await readJsonResponse(resp, 'Failed to submit abuse report.');
      if (!resp.ok) throw new Error(body.error || 'Failed to submit abuse report.');
      setShowReportForm(false);
      setReportReason('');
      setReportDetails('');
      setStatusNote(`Safety report ${body.report.id} logged for review.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setReportBusy(false);
    }
  };

  const handleAdminBlockPeer = async () => {
    if (!isStaffOrAdmin || !adminToken || !activePeer) return;
    setErrorMsg(null);
    try {
      const resp = await fetch(apiUrl('/api/tech-wing/admin/block'), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          participantId: activePeer.participantId,
          mobile: /^\d{10}$/.test(activePeer.district) ? activePeer.district : null,
          reason: 'Blocked from Technical Wing Live Chat Console'
        })
      });
      const body = await readJsonResponse(resp, 'Block action failed.');
      if (!resp.ok) throw new Error(body.error || 'Block action failed.');
      setStatusNote(`Blocked ${activePeer.fullName}.`);
      fetchDirectory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Block failed.');
    }
  };

  return (
    <div className="space-y-4">
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* Session Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#022c22] border border-emerald-800 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#064e3b] border border-[#fbbf24]/50 flex items-center justify-center text-[#fbbf24] shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{session.fullName}</p>
            <p className="text-[11px] text-[#a7f3d0] truncate">
              {session.designation} · ID: <span className="font-mono">{session.participantId}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 border ${
              wsConnected
                ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                : 'bg-amber-950 text-amber-300 border-amber-700'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{wsConnected ? 'KECT Chat Connected' : 'Connecting...'}</span>
          </span>
          <button
            type="button"
            onClick={onDisconnect}
            className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-rose-950 border border-emerald-700 hover:border-rose-700 text-xs font-bold text-emerald-100 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {/* Incoming Call Notification Banner */}
      {callState.phase === 'incoming' && (
        <div className="p-4 rounded-xl bg-amber-950 border-2 border-[#fbbf24] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#fbbf24] text-[#022c22] flex items-center justify-center shrink-0">
              <PhoneIncoming className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-black text-white">
                Incoming {callState.callType === 'video' ? '1-to-1 Video' : '1-to-1 Audio'} Call
              </p>
              <p className="text-xs text-[#fde68a]">
                Caller: <strong>{callState.peerName}</strong> ({callState.peerId})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAcceptIncomingCall}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#022c22] text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              <span>Accept</span>
            </button>
            <button
              type="button"
              onClick={handleRejectIncomingCall}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              <span>Reject</span>
            </button>
          </div>
        </div>
      )}

      {/* Outgoing Call Notification Banner */}
      {callState.phase === 'outgoing' && (
        <div className="p-4 rounded-xl bg-[#064e3b] border-2 border-[#fbbf24] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#fbbf24] text-[#022c22] flex items-center justify-center shrink-0">
              {callState.callType === 'video' ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-sm font-black text-white">
                Calling {callState.peerName}...
              </p>
              <p className="text-xs text-[#a7f3d0]">
                Waiting for recipient to Accept or Reject {callState.callType} call via KECT Chat Network.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleEndCall}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <PhoneOff className="w-4 h-4" />
            <span>End Call</span>
          </button>
        </div>
      )}

      {/* Active Audio/Video Call Panel */}
      {callState.phase === 'active' && (
        <div className="p-4 rounded-xl bg-[#022c22] border-2 border-emerald-500 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-black text-emerald-300">
                Active {callState.callType === 'video' ? 'Video' : 'Audio'} Call with {callState.peerName}
              </p>
              <p className="text-[11px] text-[#a7f3d0]">Direct 1-to-1 encrypted WebRTC media link</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMic}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                  micMuted
                    ? 'bg-amber-950 text-amber-200 border-amber-600'
                    : 'bg-[#064e3b] text-white border-emerald-700'
                }`}
              >
                {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{micMuted ? 'Unmute' : 'Mute'}</span>
              </button>
              {callState.callType === 'video' && (
                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border ${
                    camOff
                      ? 'bg-amber-950 text-amber-200 border-amber-600'
                      : 'bg-[#064e3b] text-white border-emerald-700'
                  }`}
                >
                  {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                  <span>{camOff ? 'Camera On' : 'Camera Off'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleEndCall}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Call</span>
              </button>
            </div>
          </div>

          {callState.callType === 'video' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl overflow-hidden bg-black border border-emerald-800 aspect-video relative">
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[11px] text-white font-semibold">
                  {callState.peerName}
                </span>
              </div>
              <div className="rounded-xl overflow-hidden bg-black border border-emerald-800 aspect-video relative">
                <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[11px] text-white font-semibold">
                  You ({session.fullName})
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-700 text-xs text-rose-100 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusNote && (
        <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-700 text-xs text-emerald-100 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusNote}</span>
        </div>
      )}

      {/* Two-Column Chat & Directory Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Directory */}
        <div className="lg:col-span-4 bg-[#022c22] border border-emerald-800 rounded-xl p-3 space-y-2.5 max-h-[520px] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-800">
            <h4 className="text-xs font-black text-[#fbbf24] uppercase tracking-wider">
              {isStaffOrAdmin ? 'Support Team & Active Callers' : 'Technical Support Desk'}
            </h4>
            <button
              type="button"
              onClick={fetchDirectory}
              className="text-[11px] font-bold text-[#a7f3d0] hover:text-white cursor-pointer"
            >
              Refresh
            </button>
          </div>

          {peerList.length === 0 ? (
            <p className="text-xs text-[#a7f3d0] py-6 text-center">
              {isStaffOrAdmin
                ? 'No public guests have connected yet. Connected guests appear here automatically.'
                : 'Loading Technical Wing support engineers...'}
            </p>
          ) : (
            peerList.map((peer) => {
              const selected = peer.participantId === selectedPeerId;
              return (
                <button
                  key={peer.participantId}
                  type="button"
                  onClick={() => setSelectedPeerId(peer.participantId)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer space-y-1 ${
                    selected
                      ? 'bg-[#064e3b] border-[#fbbf24] text-white'
                      : 'bg-[#064e3b]/40 border-emerald-800 text-[#ecfdf5] hover:bg-[#064e3b]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate">{peer.fullName}</span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded shrink-0 ${
                        peer.online
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {peer.online ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#a7f3d0] truncate">{peer.designation}</p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Conversation & Calling */}
        <div className="lg:col-span-8 bg-[#022c22] border border-emerald-800 rounded-xl flex flex-col h-[520px]">
          {/* Active Peer Toolbar */}
          <div className="p-3.5 border-b border-emerald-800 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-black text-white truncate">
                {activePeer ? activePeer.fullName : 'Select a Conversation'}
              </h4>
              <p className="text-[11px] text-[#a7f3d0] truncate">
                {activePeer
                  ? `${activePeer.online ? 'Online on KECT Chat Network' : 'Offline (messages will be saved for review)'}`
                  : 'Choose a support engineer or guest on the left'}
              </p>
            </div>

            {activePeer && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartCall('audio')}
                  disabled={callState.phase !== 'idle'}
                  className="px-3 py-1.5 rounded-lg bg-[#064e3b] hover:bg-[#047857] disabled:opacity-50 border border-emerald-700 text-xs font-bold text-[#ecfdf5] flex items-center gap-1.5 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Audio Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartCall('video')}
                  disabled={callState.phase !== 'idle'}
                  className="px-3 py-1.5 rounded-lg bg-[#064e3b] hover:bg-[#047857] disabled:opacity-50 border border-emerald-700 text-xs font-bold text-[#ecfdf5] flex items-center gap-1.5 cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span>Video Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReportForm((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#064e3b] hover:bg-amber-950 border border-emerald-800 text-xs font-bold text-amber-200 flex items-center gap-1 cursor-pointer"
                  title="Report spam or abuse"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report</span>
                </button>
                {isStaffOrAdmin && activePeer.roleType === 'public_tech_guest' && (
                  <button
                    type="button"
                    onClick={handleAdminBlockPeer}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-700 text-xs font-bold text-rose-200 flex items-center gap-1 cursor-pointer"
                    title="Block user from Technical Support chat"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Block</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {showReportForm && (
            <form
              onSubmit={handleSubmitReport}
              className="p-3 bg-amber-950/40 border-b border-amber-800/70 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Report Spam or Inappropriate Behaviour
                </span>
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="text-[11px] text-amber-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Reason (e.g., Spam, Abusive language)"
                  className="px-3 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
                />
                <input
                  type="text"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Optional details"
                  className="px-3 py-1.5 rounded-lg bg-[#022c22] border border-emerald-700 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                disabled={reportBusy}
                className="px-3 py-1.5 rounded-lg bg-[#fbbf24] text-[#022c22] text-xs font-black cursor-pointer"
              >
                {reportBusy ? 'Submitting...' : 'Submit Safety Report'}
              </button>
            </form>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {visibleMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-[#a7f3d0] space-y-1.5">
                <p className="font-bold text-white">No messages in this private Technical Wing thread yet.</p>
                <p>Send a text message, share an error screenshot or document, or start a 1-to-1 call.</p>
              </div>
            ) : (
              visibleMessages.map((msg) => {
                const mine = msg.senderId === session.participantId;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 border ${
                        mine
                          ? 'bg-[#064e3b] border-[#fbbf24]/60 text-white'
                          : 'bg-emerald-950/90 border-emerald-800 text-[#ecfdf5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[10px] text-[#a7f3d0]">
                        <span className="font-bold text-[#fbbf24]">{msg.senderName}</span>
                        <span>{new Date(msg.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      {msg.attachmentMeta && (
                        <div className="pt-1 flex items-center justify-between gap-2 bg-[#022c22]/80 border border-emerald-800 rounded-lg px-2.5 py-1.5">
                          <span className="flex items-center gap-1.5 text-[11px] truncate">
                            <FileText className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                            <span className="truncate">{msg.attachmentMeta.fileName}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadAttachment(
                                msg.attachmentMeta!.id,
                                msg.attachmentMeta!.fileName
                              )
                            }
                            className="px-2 py-1 rounded bg-[#fbbf24] text-[#022c22] text-[10px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input & File Upload */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-emerald-800 flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.txt"
              onChange={handleUploadFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="h-10 px-3 rounded-xl bg-[#064e3b] hover:bg-[#047857] border border-emerald-700 text-xs font-bold text-[#fde68a] flex items-center gap-1.5 shrink-0 cursor-pointer"
              title="Attach screenshot or document (PDF, JPG, PNG, DOC, TXT, max 10MB)"
            >
              <Paperclip className="w-4 h-4 text-[#fbbf24]" />
              <span className="hidden sm:inline">{uploading ? 'Uploading...' : 'Attach'}</span>
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={2000}
              placeholder="Write a private technical support message..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#064e3b] border border-emerald-700 text-xs text-white placeholder-emerald-300/60 focus:outline-none focus:border-[#fbbf24]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="h-10 px-4 rounded-xl bg-[#fbbf24] hover:brightness-105 disabled:opacity-50 text-[#022c22] text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Sending' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
