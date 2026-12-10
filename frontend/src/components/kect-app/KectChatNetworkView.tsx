import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageSquare,
  Video,
  Phone,
  Send,
  Paperclip,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Users,
  Search,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  CornerUpLeft,
  Forward,
  Download,
  Radio,
  ArrowUpRight,
  LogOut,
  CheckCheck,
  FileText,
  Megaphone,
  ClipboardCheck
} from 'lucide-react';
import { useKect, KectChatParticipant } from './KectContext';
import { KectChatChannelType, KectChatLevel, KectChatNetworkMessage } from '../../types/kectTypes';
import { PublicSuggestionsComplaintsPanel } from './PublicSuggestionsComplaintsPanel';
import { KectCommitteeReportingPanel } from './KectCommitteeReportingPanel';

interface ChannelDef {
  id: string;
  label: string;
  desc: string;
  channelType: KectChatChannelType;
  level: KectChatLevel;
}

const TEST_PERSONA_OPTIONS = [
  { id: 'MAIN-ADMIN-HO', label: '1. Main Admin (Head Office)' },
  { id: 'TEST-STATE-AP-01', label: '2. State Committee Lead (AP)' },
  { id: 'TEST-DIST-VSP-01', label: '3. District Secretary (Visakhapatnam)' },
  { id: 'TEST-MND-VSP-01', label: '4. Mandal Staff (Visakhapatnam Urban)' },
  { id: 'TEST-VLG-ARILOVA-01', label: '5. Village Committee Member (Arilova)' }
];

const DIRECT_TOPICS: Array<'General' | 'Complaint' | 'Suggestion' | 'Urgent Information' | 'Project Report'> = [
  'Urgent Information',
  'Project Report',
  'Complaint',
  'Suggestion',
  'General'
];

export const KectChatNetworkView: React.FC = () => {
  const {
    adminSession,
    chatSession,
    chatTestMode,
    chatNetworkMessages,
    chatDirectory,
    chatFiles,
    wsConnected,
    lastWebRtcSignal,
    clearWebRtcSignal,
    sendWebRtcSignal,
    loginChatSession,
    logoutChatSession,
    toggleChatTestMode,
    fetchChatMessages,
    fetchChatFiles,
    uploadChatFile,
    downloadChatFile,
    sendNetworkMessage,
    markNetworkMessageRead,
    deleteNetworkMessage
  } = useKect();

  // Top-level Chat Network workspace mode ('public_desk' vs 'member_network' vs 'member_daily')
  const [networkViewMode, setNetworkViewMode] = useState<'public_desk' | 'member_network' | 'member_daily'>(() =>
    chatSession ? 'member_network' : 'public_desk'
  );

  // Auth inputs
  const [loginCred, setLoginCred] = useState('');
  const [loginMobile, setLoginMobile] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Channel & Directory Navigation
  const [activeChannelId, setActiveChannelId] = useState<string>('national-committee');
  const [activeChannelType, setActiveChannelType] = useState<KectChatChannelType>('committee_group');
  const [activeChannelLevel, setActiveChannelLevel] = useState<KectChatLevel>('national');
  const [activePrivatePartner, setActivePrivatePartner] = useState<KectChatParticipant | null>(null);

  // Compose & Media states
  const [msgText, setMsgText] = useState('');
  const [searchText, setSearchText] = useState('');
  const [showFileVault, setShowFileVault] = useState(false);
  const [fileExtFilter, setFileExtFilter] = useState('all');
  const [pendingAttachmentId, setPendingAttachmentId] = useState<string | null>(null);
  const [pendingAttachmentName, setPendingAttachmentName] = useState<string | null>(null);
  const [pendingMediaKind, setPendingMediaKind] = useState<'text' | 'file' | 'audio' | 'video'>('text');
  const [replyingTo, setReplyingTo] = useState<KectChatNetworkMessage | null>(null);
  const [forwardingMsg, setForwardingMsg] = useState<KectChatNetworkMessage | null>(null);
  const [forwardTargetId, setForwardTargetId] = useState<string>('national-committee');
  const [directTopic, setDirectTopic] = useState<'General' | 'Complaint' | 'Suggestion' | 'Urgent Information' | 'Project Report'>('Urgent Information');

  // HO Broadcast Targeting (Main Admin only)
  const [broadcastTargetState, setBroadcastTargetState] = useState('');
  const [broadcastTargetDistrict, setBroadcastTargetDistrict] = useState('');
  const [broadcastTargetMandal, setBroadcastTargetMandal] = useState('');
  const [broadcastTargetVillage, setBroadcastTargetVillage] = useState('');

  // Inline feedback & errors
  const [chatError, setChatError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  // Voice / Video Clip Recording (MediaRecorder)
  const [recordingMode, setRecordingMode] = useState<'audio' | 'video' | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Live WebRTC Peer Call Modal
  const [callOpen, setCallOpen] = useState(false);
  const [callKind, setCallKind] = useState<'audio' | 'video'>('video');
  const [callPartner, setCallPartner] = useState<{ id: string; name: string } | null>(null);
  const [callStatus, setCallStatus] = useState<string>('Idle');
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCamMuted, setIsCamMuted] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const hierarchicalChannels: ChannelDef[] = useMemo(() => {
    const st = (chatSession?.state || 'AP').replace(/\s+/g, '-').toLowerCase();
    const dt = (chatSession?.district || 'VSP').replace(/\s+/g, '-').toLowerCase();
    const mn = (chatSession?.mandal || 'URBAN').replace(/\s+/g, '-').toLowerCase();
    const vg = (chatSession?.village || 'ARILOVA').replace(/\s+/g, '-').toLowerCase();
    return [
      { id: 'national-committee', label: '1. National Committee', desc: 'All-India 20 Committees', channelType: 'committee_group', level: 'national' },
      { id: 'national-staff', label: '1B. National Staff Desk', desc: 'Head Office Administration', channelType: 'staff_group', level: 'national' },
      { id: `state-${st}-committee`, label: `2. State Committee (${chatSession?.state || 'State'})`, desc: 'State Unit Channel', channelType: 'committee_group', level: 'state' },
      { id: `state-${st}-staff`, label: '2B. State Staff & Projects', desc: 'State Staff Group', channelType: 'staff_group', level: 'state' },
      { id: `dist-${st}-${dt}-committee`, label: `3. District Committee (${chatSession?.district || 'District'})`, desc: 'District Wing', channelType: 'committee_group', level: 'district' },
      { id: `dist-${st}-${dt}-staff`, label: '3B. District Staff Group', desc: 'District Coordination', channelType: 'staff_group', level: 'district' },
      { id: `mandal-${mn}-committee`, label: `4. Mandal / Block (${chatSession?.mandal || 'Mandal'})`, desc: 'Mandal Committee', channelType: 'committee_group', level: 'mandal' },
      { id: `mandal-${mn}-staff`, label: '4B. Mandal Staff Desk', desc: 'Mandal Field Staff', channelType: 'staff_group', level: 'mandal' },
      { id: `village-${vg}-committee`, label: `5. Village Committee (${chatSession?.village || 'Village'})`, desc: 'Gram Panchayat Wing', channelType: 'committee_group', level: 'village' },
      { id: `village-${vg}-staff`, label: '5B. Village Staff Group', desc: 'Village Workers & Stores', channelType: 'staff_group', level: 'village' },
      { id: 'reporting-chain-upward', label: 'Reporting Chain (Vlg → HO)', desc: 'Village → Mandal → Dist → State → HO', channelType: 'reporting_chain', level: chatSession?.level || 'village' },
      { id: 'ho-broadcasts', label: 'Head Office Broadcasts', desc: 'All-Level / State / District Directives', channelType: 'ho_broadcast', level: 'national' },
      { id: 'village-direct-main-admin', label: 'Direct Msg to Main Admin', desc: 'Village Direct Priority Line (Bypasses Mid Tiers)', channelType: 'village_direct_admin', level: 'village' }
    ];
  }, [chatSession]);

  const displayedMessages = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return chatNetworkMessages.filter((m) => {
      if (activeChannelType === 'private' && activePrivatePartner && chatSession) {
        const isPair =
          m.channelType === 'private' &&
          ((m.senderId === chatSession.participantId && m.recipientId === activePrivatePartner.participantId) ||
            (m.senderId === activePrivatePartner.participantId && m.recipientId === chatSession.participantId));
        if (!isPair) return false;
      } else if (activeChannelType === 'village_direct_admin') {
        if (m.channelType !== 'village_direct_admin') return false;
      } else if (activeChannelType === 'ho_broadcast') {
        if (m.channelType !== 'ho_broadcast') return false;
      } else if (m.channelId !== activeChannelId) {
        return false;
      }

      if (!q) return true;
      return (
        m.content.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        (m.attachmentMeta?.fileName || '').toLowerCase().includes(q)
      );
    });
  }, [chatNetworkMessages, activeChannelId, activeChannelType, activePrivatePartner, chatSession, searchText]);

  // Mark visible unread messages as Read automatically
  useEffect(() => {
    if (!chatSession) return;
    displayedMessages.forEach((m) => {
      if (m.senderId !== chatSession.participantId && !m.readBy.includes(chatSession.participantId)) {
        markNetworkMessageRead(m.id).catch(() => {});
      }
    });
  }, [displayedMessages, chatSession, markNetworkMessageRead]);

  // Handle incoming WebRTC signaling frames from live WS
  useEffect(() => {
    if (!lastWebRtcSignal || !chatSession) return;
    const { type, payload } = lastWebRtcSignal;

    const handleSignal = async () => {
      try {
        if (type === 'webrtc:offer' && payload?.sdp) {
          setCallPartner({ id: payload.fromId, name: payload.fromName || 'KECT Member' });
          setCallKind(payload.kind || 'video');
          setCallOpen(true);
          setCallStatus('Incoming call connected...');

          const pc = createPeerConnection(payload.fromId);
          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              audio: true,
              video: payload.kind === 'video'
            });
            localStreamRef.current = stream;
            if (localVideoRef.current) localVideoRef.current.srcObject = stream;
            stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
          } catch {
            // Audio/camera fallback receive-only if browser blocks hardware
          }
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          sendWebRtcSignal('webrtc:answer', {
            targetParticipantId: payload.fromId,
            sdp: answer
          });
        } else if (type === 'webrtc:answer' && payload?.sdp && pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          setCallStatus('Connected (Live Encrypted Stream)');
        } else if (type === 'webrtc:ice' && payload?.candidate && pcRef.current) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
        } else if (type === 'webrtc:hangup') {
          endWebRtcCall(false);
        }
      } catch {
        // ignore SDP edge error
      } finally {
        clearWebRtcSignal();
      }
    };

    handleSignal();
  }, [lastWebRtcSignal, chatSession]);

  function createPeerConnection(targetId: string): RTCPeerConnection {
    if (pcRef.current) {
      pcRef.current.close();
    }
    const turnUrl = (import.meta as any).env?.VITE_WEBRTC_TURN_URL;
    const iceServers: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }];
    if (turnUrl) {
      iceServers.push({
        urls: turnUrl,
        username: (import.meta as any).env?.VITE_WEBRTC_TURN_USER || undefined,
        credential: (import.meta as any).env?.VITE_WEBRTC_TURN_PASS || undefined
      });
    }
    const pc = new RTCPeerConnection({ iceServers });
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendWebRtcSignal('webrtc:ice', { targetParticipantId: targetId, candidate: ev.candidate });
      }
    };
    pc.ontrack = (ev) => {
      if (remoteVideoRef.current && ev.streams[0]) {
        remoteVideoRef.current.srcObject = ev.streams[0];
      }
    };
    pcRef.current = pc;
    return pc;
  }

  const startWebRtcCall = async (target: { id: string; name: string }, kind: 'audio' | 'video') => {
    setCallPartner(target);
    setCallKind(kind);
    setCallOpen(true);
    setCallStatus(`Calling ${target.name}...`);
    const pc = createPeerConnection(target.id);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: kind === 'video'
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
    } catch {
      setCallStatus('Camera/Mic unavailable — signaling offer active');
    }
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    sendWebRtcSignal('webrtc:offer', {
      targetParticipantId: target.id,
      kind,
      sdp: offer
    });
  };

  const endWebRtcCall = (notifyPeer = true) => {
    if (notifyPeer && callPartner) {
      sendWebRtcSignal('webrtc:hangup', { targetParticipantId: callPartner.id });
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setCallOpen(false);
    setCallPartner(null);
    setCallStatus('Idle');
  };

  const handleMemberAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      await loginChatSession({ credential: loginCred.trim(), mobile: loginMobile.trim(), testDb: false });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Access denied.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminQuickLogin = async () => {
    if (!adminSession) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await loginChatSession({ adminToken: adminSession.token, testDb: false });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to link Admin Session.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePersonaLogin = async (personaId: string) => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await loginChatSession({ testPersonaId: personaId, testDb: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Test Persona login failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUploadAttachment = async (file: File) => {
    setChatError(null);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      try {
        const saved = await uploadChatFile({
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl,
          sizeBytes: file.size
        });
        setPendingAttachmentId(saved.id);
        setPendingAttachmentName(saved.fileName);
        if (saved.fileExt === 'mp3' || saved.fileExt === 'wav' || saved.fileExt === 'ogg' || saved.fileExt === 'webm') {
          setPendingMediaKind('audio');
        } else if (saved.fileExt === 'mp4' || saved.fileExt === 'mov') {
          setPendingMediaKind('video');
        } else {
          setPendingMediaKind('file');
        }
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Attachment upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const startMediaRecording = async (kind: 'audio' | 'video') => {
    setChatError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: kind === 'video' });
      recordedChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunksRef.current, { type: kind === 'video' ? 'video/mp4' : 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async (e) => {
          const dataUrl = e.target?.result as string;
          if (!dataUrl) return;
          try {
            const ext = kind === 'video' ? 'mp4' : 'webm';
            const saved = await uploadChatFile({
              fileName: `kect-${kind}-note-${Date.now()}.${ext}`,
              mimeType: blob.type || (kind === 'video' ? 'video/mp4' : 'audio/webm'),
              dataUrl,
              sizeBytes: blob.size
            });
            setPendingAttachmentId(saved.id);
            setPendingAttachmentName(saved.fileName);
            setPendingMediaKind(kind);
          } catch (err) {
            setChatError(err instanceof Error ? err.message : 'Failed to save voice/video clip.');
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecordingMode(kind);
    } catch {
      setChatError(`Microphone${kind === 'video' ? '/Camera' : ''} permission denied or unavailable.`);
    }
  };

  const stopMediaRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecordingMode(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() && !pendingAttachmentId) return;
    setSending(true);
    setChatError(null);
    try {
      await sendNetworkMessage({
        channelId:
          activeChannelType === 'private' && activePrivatePartner && chatSession
            ? [chatSession.participantId, activePrivatePartner.participantId].sort().join('__')
            : activeChannelId,
        channelType: activeChannelType,
        level: activeChannelLevel,
        content: msgText.trim() || (pendingAttachmentName ? `Shared attachment: ${pendingAttachmentName}` : ''),
        mediaKind: pendingAttachmentId ? pendingMediaKind : 'text',
        attachmentId: pendingAttachmentId || undefined,
        recipientId:
          activeChannelType === 'private' && activePrivatePartner
            ? activePrivatePartner.participantId
            : activeChannelType === 'village_direct_admin'
            ? 'MAIN-ADMIN-HO'
            : undefined,
        targetState: activeChannelType === 'ho_broadcast' ? broadcastTargetState.trim() || undefined : undefined,
        targetDistrict: activeChannelType === 'ho_broadcast' ? broadcastTargetDistrict.trim() || undefined : undefined,
        targetMandal: activeChannelType === 'ho_broadcast' ? broadcastTargetMandal.trim() || undefined : undefined,
        targetVillage: activeChannelType === 'ho_broadcast' ? broadcastTargetVillage.trim() || undefined : undefined,
        replyToId: replyingTo?.id,
        replySnippet: replyingTo?.content.slice(0, 80),
        directTopic: activeChannelType === 'village_direct_admin' ? directTopic : undefined
      });
      setMsgText('');
      setPendingAttachmentId(null);
      setPendingAttachmentName(null);
      setPendingMediaKind('text');
      setReplyingTo(null);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleTriggerDownload = async (fileId: string) => {
    try {
      const f = await downloadChatFile(fileId);
      const a = document.createElement('a');
      a.href = f.dataUrl;
      a.download = f.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#241208] via-[#33170b] to-[#241208] p-5 rounded-2xl border border-amber-900/50 text-amber-50 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                  5-Tier Real-Time WebSocket Network
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                    wsConnected
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                      : 'bg-black/50 text-amber-300 border-amber-700/40'
                  }`}
                >
                  {wsConnected ? 'WS LIVE CONNECTED' : chatSession ? 'WS RECONNECTING...' : 'LOCKED (APPROVED ACCESS)'}
                </span>
                {chatTestMode && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-950/70 text-orange-300 border border-orange-500/40 font-bold">
                    ISOLATED TEST DATABASE MODE
                  </span>
                )}
              </div>
              <h2 className="text-xl font-black text-amber-100 mt-1">
                National-to-Village KECT Communication & File Network
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => toggleChatTestMode(!chatTestMode)}
              className={`px-3 py-2 rounded-xl border font-bold cursor-pointer ${
                chatTestMode
                  ? 'bg-orange-600 text-white border-orange-400'
                  : 'bg-black/40 text-amber-200 border-amber-700/50 hover:bg-white/5'
              }`}
            >
              {chatTestMode ? 'Exit Test DB Sandbox' : 'Switch to Test DB Sandbox'}
            </button>
            {chatSession && (
              <button
                type="button"
                onClick={logoutChatSession}
                className="px-3 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-500/40 font-bold flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 bg-black/40 rounded-xl border border-amber-500/30 flex items-start space-x-2.5 text-xs text-amber-200/90">
          <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p>
            <strong className="text-amber-300">Dual-Mode Communication Protection:</strong> <strong>Public Suggestions &amp; Complaints</strong> is open to any citizen via Mobile OTP &amp; routes directly to Main Admin. The <strong>5-Level Member &amp; Admin Chat Network</strong> remains strictly restricted to Main Admin Approved COD members &amp; staff.
          </p>
        </div>

        {/* Mode Switcher Bar inside Chat Network */}
        <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setNetworkViewMode('public_desk')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-black border flex items-center gap-2 transition-all cursor-pointer ${
              networkViewMode === 'public_desk'
                ? 'bg-emerald-500 text-stone-950 border-emerald-300 shadow-lg'
                : 'bg-black/45 text-emerald-200 border-emerald-700/50 hover:bg-emerald-950/50'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>PUBLIC SUGGESTIONS &amp; COMPLAINTS (Open Public Access)</span>
          </button>
          <button
            type="button"
            onClick={() => setNetworkViewMode('member_network')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-black border flex items-center gap-2 transition-all cursor-pointer ${
              networkViewMode === 'member_network'
                ? 'bg-amber-500 text-stone-950 border-amber-300 shadow-lg'
                : 'bg-black/45 text-amber-200 border-amber-700/50 hover:bg-white/5'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>5-Level Member &amp; Admin Chat Network</span>
          </button>
          {chatSession && !chatSession.isTestDb && (
            <button
              type="button"
              onClick={() => setNetworkViewMode('member_daily')}
              className={`min-h-[42px] px-4 py-2 rounded-xl font-black border flex items-center gap-2 transition-all cursor-pointer ${
                networkViewMode === 'member_daily'
                  ? 'bg-amber-400 text-stone-950 border-amber-200 shadow-lg'
                  : 'bg-black/45 text-amber-200 border-amber-700/50 hover:bg-white/5'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>My Daily Work Report</span>
            </button>
          )}
        </div>
      </div>

      {networkViewMode === 'public_desk' ? (
        <PublicSuggestionsComplaintsPanel />
      ) : networkViewMode === 'member_daily' && chatSession && !chatSession.isTestDb ? (
        <KectCommitteeReportingPanel
          defaultLevel={chatSession.level}
          defaultState={chatSession.state}
          defaultDistrict={chatSession.district}
          defaultMandal={chatSession.mandal}
          defaultVillage={chatSession.village}
          initialTab="member_daily"
          memberOnlyMode
        />
      ) : (
        <>
          {/* AUTHENTICATION GATE WHEN NOT LOGGED INTO CHAT */}
          {!chatSession ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <form onSubmit={handleMemberAuth} className="bg-[#331c12] p-5 rounded-2xl border border-amber-700/50 space-y-4">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-black text-amber-100">
                Approved Member & Committee Login
              </h3>
            </div>
            <p className="text-amber-200/80">
              Enter your <strong>COD Number</strong> (e.g. KECT-COD-2026-...) or <strong>Application ID</strong> along with your registered 10-digit Mobile Number. Unapproved / pending applications are automatically blocked.
            </p>
            <div className="space-y-3">
              <input
                type="text"
                required
                placeholder="COD Number or Application ID *"
                value={loginCred}
                onChange={(e) => setLoginCred(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
              />
              <input
                type="tel"
                required
                placeholder="10-Digit Registered Mobile Number *"
                value={loginMobile}
                onChange={(e) => setLoginMobile(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 bg-black/50 border border-amber-900/60 rounded-xl text-amber-100"
              />
            </div>
            {authError && (
              <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-200 font-semibold">
                {authError}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={authBusy}
                className="min-h-[42px] px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl cursor-pointer"
              >
                {authBusy ? 'Verifying...' : 'Connect to KECT Chat Network'}
              </button>
              {adminSession && (
                <button
                  type="button"
                  onClick={handleAdminQuickLogin}
                  disabled={authBusy}
                  className="min-h-[42px] px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl cursor-pointer"
                >
                  Login with Active Admin ({adminSession.role.replace('_', ' ').toUpperCase()})
                </button>
              )}
            </div>
          </form>

          <div className="bg-[#241208] p-5 rounded-2xl border border-amber-900/50 space-y-3">
            <h3 className="text-base font-black text-amber-200 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Multi-Level Testing Environment (Isolated Test DB)</span>
            </h3>
            <p className="text-amber-200/80">
              Use the isolated Test Database (<span className="font-mono text-amber-300">.data/kect_india_test.db</span>) to test real-time National-to-Village routing, File Transfers, and Direct Village-to-Main-Admin communication across tabs without touching Production records:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TEST_PERSONA_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePersonaLogin(p.id)}
                  className="p-2.5 bg-black/45 hover:bg-amber-500/20 border border-amber-800/50 hover:border-amber-400 rounded-xl text-left text-amber-100 font-semibold cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* AUTHENTICATED 5-TIER CHAT WORKSPACE */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* LEFT SIDEBAR: 5 ORGANIZATIONAL LEVELS + DIRECT + BROADCASTS + DIRECTORY */}
          <div className="lg:col-span-1 bg-[#331c12] p-3 rounded-2xl border border-amber-900/40 space-y-4 max-h-[680px] overflow-y-auto text-xs">
            <div className="p-2.5 bg-black/40 rounded-xl border border-emerald-500/30 space-y-0.5">
              <div className="font-black text-amber-100 truncate">{chatSession.fullName}</div>
              <div className="text-[10px] text-amber-300 truncate">{chatSession.designation}</div>
              <div className="text-[10px] text-emerald-300 font-mono truncate">
                {chatSession.level.toUpperCase()} · {chatSession.village}, {chatSession.district}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-amber-300 uppercase px-1">
                5-Tier Channels & Direct Lines
              </div>
              {hierarchicalChannels.map((ch) => {
                const isActive = activeChannelType !== 'private' && activeChannelId === ch.id;
                const count = chatNetworkMessages.filter((m) =>
                  ch.channelType === 'village_direct_admin'
                    ? m.channelType === 'village_direct_admin'
                    : ch.channelType === 'ho_broadcast'
                    ? m.channelType === 'ho_broadcast'
                    : m.channelId === ch.id
                ).length;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setActiveChannelId(ch.id);
                      setActiveChannelType(ch.channelType);
                      setActiveChannelLevel(ch.level);
                      setActivePrivatePartner(null);
                      setShowFileVault(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-500/20 border-amber-400 text-amber-100 font-bold'
                        : ch.channelType === 'village_direct_admin'
                        ? 'bg-emerald-950/35 border-emerald-500/30 text-emerald-200 hover:bg-emerald-900/30'
                        : 'bg-black/25 border-transparent text-amber-200/85 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate">{ch.label}</span>
                      {count > 0 && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/50 text-amber-300 font-mono">
                          {count}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] opacity-70 truncate mt-0.5">{ch.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* 1-to-1 Member Directory with Live Presence */}
            <div className="space-y-1.5 pt-2 border-t border-amber-900/40">
              <div className="text-[11px] font-bold text-amber-300 uppercase px-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Direct 1-to-1 Members ({chatDirectory.length})</span>
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {chatDirectory
                  .filter((p) => p.participantId !== chatSession.participantId)
                  .map((p) => (
                    <div
                      key={p.participantId}
                      className={`p-2 rounded-xl border flex items-center justify-between gap-1.5 ${
                        activeChannelType === 'private' && activePrivatePartner?.participantId === p.participantId
                          ? 'bg-amber-500/20 border-amber-400'
                          : 'bg-black/25 border-amber-900/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActivePrivatePartner(p);
                          setActiveChannelType('private');
                          setActiveChannelLevel(p.level);
                          setActiveChannelId([chatSession.participantId, p.participantId].sort().join('__'));
                          setShowFileVault(false);
                        }}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${p.online ? 'bg-emerald-400' : 'bg-stone-500'}`} />
                          <span className="font-semibold text-amber-100 truncate">{p.fullName}</span>
                        </div>
                        <div className="text-[10px] text-amber-300/75 truncate">
                          {p.level.toUpperCase()} · {p.village || p.district}
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startWebRtcCall({ id: p.participantId, name: p.fullName }, 'audio')}
                          title="Start Voice Call"
                          className="p-1 rounded bg-black/40 hover:bg-emerald-700 text-emerald-300 cursor-pointer"
                        >
                          <Phone className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startWebRtcCall({ id: p.participantId, name: p.fullName }, 'video')}
                          title="Start Video Call"
                          className="p-1 rounded bg-black/40 hover:bg-emerald-700 text-sky-300 cursor-pointer"
                        >
                          <Video className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* RIGHT MAIN WORKSPACE: LIVE MESSAGES / FILE TRANSFER VAULT */}
          <div className="lg:col-span-3 bg-[#331c12] rounded-2xl border border-amber-600/40 flex flex-col h-[680px]">
            {/* Channel Toolbar */}
            <div className="p-3.5 border-b border-amber-900/40 bg-black/30 rounded-t-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div>
                <h3 className="font-black text-amber-100 text-sm">
                  {activeChannelType === 'private' && activePrivatePartner
                    ? `Private 1-to-1: ${activePrivatePartner.fullName} (${activePrivatePartner.designation})`
                    : hierarchicalChannels.find((c) => c.id === activeChannelId)?.label || 'KECT Chat Channel'}
                </h3>
                <p className="text-[10px] text-amber-300/75">
                  Multi-Format Transfer (PDF, JPG/PNG, PSD, MP4/MOV, MP3/WAV, DOC/XLS/PPT, ZIP/RAR)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeChannelType !== 'private' && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        startWebRtcCall(
                          {
                            id: activeChannelId,
                            name:
                              hierarchicalChannels.find((c) => c.id === activeChannelId)?.label ||
                              'KECT Group Audio Call'
                          },
                          'audio'
                        )
                      }
                      title="Start Group Audio Call"
                      className="px-2.5 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/40 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Group Audio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startWebRtcCall(
                          {
                            id: activeChannelId,
                            name:
                              hierarchicalChannels.find((c) => c.id === activeChannelId)?.label ||
                              'KECT Group Video Meeting'
                          },
                          'video'
                        )
                      }
                      title="Start Group Video Meeting"
                      className="px-2.5 py-1 rounded-lg bg-sky-950/60 hover:bg-sky-800 text-sky-200 border border-sky-500/40 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Group Video Meet</span>
                    </button>
                  </>
                )}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-amber-400" />
                  <input
                    type="text"
                    placeholder="Search msgs / files..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="pl-7 pr-2.5 py-1 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100 w-40 sm:w-48"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowFileVault(!showFileVault);
                    fetchChatFiles(searchText, fileExtFilter).catch(() => {});
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold flex items-center gap-1 cursor-pointer ${
                    showFileVault
                      ? 'bg-amber-500 text-stone-950 border-amber-400'
                      : 'bg-black/40 text-amber-200 border-amber-700/50'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Files ({chatFiles.length})</span>
                </button>
              </div>
            </div>

            {showFileVault ? (
              /* FILE VAULT & FORMAT FILTER VIEW */
              <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-amber-100">Shared Files & Media Vault</h4>
                  <select
                    value={fileExtFilter}
                    onChange={(e) => {
                      setFileExtFilter(e.target.value);
                      fetchChatFiles(searchText, e.target.value).catch(() => {});
                    }}
                    className="px-2.5 py-1 bg-black/50 border border-amber-900/60 rounded-lg text-amber-100"
                  >
                    <option value="all">All Extensions</option>
                    {['pdf', 'jpg', 'png', 'psd', 'mp4', 'mov', 'mp3', 'wav', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar'].map(
                      (ext) => (
                        <option key={ext} value={ext}>
                          .{ext.toUpperCase()}
                        </option>
                      )
                    )}
                  </select>
                </div>
                {chatFiles.length === 0 ? (
                  <p className="text-amber-300/70 py-10 text-center">No files uploaded yet in this database.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {chatFiles.map((f) => (
                      <div key={f.id} className="p-3 bg-black/40 rounded-xl border border-amber-900/40 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-amber-100 truncate">{f.fileName}</div>
                          <div className="text-[10px] text-amber-300/75">
                            By {f.uploadedBy} · {(f.sizeBytes / 1024).toFixed(1)} KB · .{f.fileExt.toUpperCase()}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTriggerDownload(f.id)}
                          className="px-2.5 py-1 bg-amber-500 text-stone-950 font-bold rounded-lg flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3 h-3" />
                          <span>Save</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* LIVE CHAT MESSAGES FEED */
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {displayedMessages.length === 0 ? (
                  <div className="text-center py-16 text-amber-400/70 text-xs space-y-1">
                    <div>No messages yet in this channel.</div>
                    <div>
                      {activeChannelType === 'village_direct_admin'
                        ? 'Village Committee Members & Staff can send Urgent Information, Project Reports, Complaints or Suggestions directly to Main Admin.'
                        : 'Send the first real-time message or attach a file below.'}
                    </div>
                  </div>
                ) : (
                  displayedMessages.map((msg) => {
                    const isMine = msg.senderId === chatSession.participantId;
                    return (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-xl border space-y-2 text-xs ${
                          msg.channelType === 'ho_broadcast'
                            ? 'bg-gradient-to-r from-amber-950/60 to-black/60 border-amber-500/60'
                            : isMine
                            ? 'bg-[#241208] border-amber-600/50'
                            : 'bg-black/40 border-amber-900/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-amber-100">{msg.senderName}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-semibold">
                                {msg.senderDesignation}
                              </span>
                              <span className="text-[10px] text-amber-400/80">
                                ({msg.senderLevel.toUpperCase()} · {msg.senderVillage || msg.senderDistrict})
                              </span>
                              {msg.directTopic && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-950/60 text-sky-300 border border-sky-500/40 font-bold">
                                  {msg.directTopic}
                                </span>
                              )}
                              {msg.reviewStatus && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 font-bold">
                                  HO Status: {msg.reviewStatus}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setReplyingTo(msg)}
                              title="Reply"
                              className="p-1 rounded text-amber-300/80 hover:text-white hover:bg-white/5 cursor-pointer"
                            >
                              <CornerUpLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setForwardingMsg(msg)}
                              title="Forward"
                              className="p-1 rounded text-amber-300/80 hover:text-white hover:bg-white/5 cursor-pointer"
                            >
                              <Forward className="w-3.5 h-3.5" />
                            </button>
                            {chatSession.roleType === 'main_admin' && (
                              <button
                                type="button"
                                onClick={() => deleteNetworkMessage(msg.id).catch((err) => setChatError(err.message))}
                                title="Delete Message (Main Admin Only)"
                                className="p-1 rounded text-red-400/80 hover:text-red-300 hover:bg-white/5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {msg.replySnippet && (
                          <div className="text-[11px] bg-black/50 px-2.5 py-1 rounded border-l-2 border-amber-400 text-amber-300/85">
                            Reply to: {msg.replySnippet}
                          </div>
                        )}

                        <p className="text-amber-50 leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                        {msg.attachmentMeta && (
                          <div className="p-2.5 bg-black/50 rounded-lg border border-amber-800/40 flex items-center justify-between gap-2">
                            <div className="truncate">
                              <span className="font-bold text-amber-200">{msg.attachmentMeta.fileName}</span>{' '}
                              <span className="text-[10px] text-amber-400/80">
                                ({(msg.attachmentMeta.sizeBytes / 1024).toFixed(1)} KB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTriggerDownload(msg.attachmentMeta!.id)}
                              className="px-2.5 py-1 bg-amber-500 text-stone-950 font-bold rounded text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download</span>
                            </button>
                          </div>
                        )}

                        {msg.actionTakenNote && (
                          <div className="p-2 bg-emerald-950/50 border border-emerald-500/30 rounded text-emerald-200 text-[11px]">
                            <strong>Main Admin Action Taken:</strong> {msg.actionTakenNote}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-amber-400/70 pt-1 border-t border-amber-900/30">
                          <span>{msg.createdAt.slice(0, 19).replace('T', ' ')}</span>
                          <span className="flex items-center gap-1">
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>
                              {msg.readBy.length > 1 ? `Read by ${msg.readBy.length}` : msg.deliveryStatus}
                            </span>
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* MESSAGE COMPOSER BAR */}
            <form onSubmit={handleSend} className="p-3 border-t border-amber-900/40 bg-black/40 rounded-b-2xl space-y-2 text-xs">
              {chatError && (
                <div className="p-2 rounded bg-red-950/60 border border-red-500/40 text-red-200">{chatError}</div>
              )}

              {replyingTo && (
                <div className="flex items-center justify-between bg-black/50 px-3 py-1 rounded-lg border border-amber-700/50 text-[11px]">
                  <span className="truncate text-amber-200">
                    Replying to <strong>{replyingTo.senderName}</strong>: {replyingTo.content.slice(0, 60)}
                  </span>
                  <button type="button" onClick={() => setReplyingTo(null)} className="text-red-300 font-bold cursor-pointer">
                    ✕
                  </button>
                </div>
              )}

              {pendingAttachmentName && (
                <div className="flex items-center justify-between bg-emerald-950/50 px-3 py-1 rounded-lg border border-emerald-500/40 text-[11px]">
                  <span className="text-emerald-200 font-semibold">
                    Attached ({pendingMediaKind}): {pendingAttachmentName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingAttachmentId(null);
                      setPendingAttachmentName(null);
                      setPendingMediaKind('text');
                    }}
                    className="text-red-300 font-bold cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Special Options Row: Village Direct Topic or HO Broadcast Target */}
              {activeChannelType === 'village_direct_admin' && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-emerald-300 font-bold flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Direct Line Topic:
                  </span>
                  <select
                    value={directTopic}
                    onChange={(e) => setDirectTopic(e.target.value as any)}
                    className="px-2.5 py-1 bg-black/60 border border-emerald-500/40 rounded-lg text-emerald-100 font-semibold"
                  >
                    {DIRECT_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeChannelType === 'ho_broadcast' && chatSession.roleType === 'main_admin' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  <input
                    type="text"
                    placeholder="Target State (blank=All India)"
                    value={broadcastTargetState}
                    onChange={(e) => setBroadcastTargetState(e.target.value)}
                    className="px-2 py-1 bg-black/60 border border-amber-800/50 rounded text-[11px] text-amber-100"
                  />
                  <input
                    type="text"
                    placeholder="Target District (optional)"
                    value={broadcastTargetDistrict}
                    onChange={(e) => setBroadcastTargetDistrict(e.target.value)}
                    className="px-2 py-1 bg-black/60 border border-amber-800/50 rounded text-[11px] text-amber-100"
                  />
                  <input
                    type="text"
                    placeholder="Target Mandal (optional)"
                    value={broadcastTargetMandal}
                    onChange={(e) => setBroadcastTargetMandal(e.target.value)}
                    className="px-2 py-1 bg-black/60 border border-amber-800/50 rounded text-[11px] text-amber-100"
                  />
                  <input
                    type="text"
                    placeholder="Target Village (optional)"
                    value={broadcastTargetVillage}
                    onChange={(e) => setBroadcastTargetVillage(e.target.value)}
                    className="px-2 py-1 bg-black/60 border border-amber-800/50 rounded text-[11px] text-amber-100"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="p-2 rounded-xl bg-black/50 hover:bg-white/5 border border-amber-800/50 text-amber-300 cursor-pointer" title="Attach File (PDF, JPG/PNG, PSD, MP4, MP3, DOC, XLS, PPT, ZIP/RAR)">
                  <Paperclip className="w-4 h-4" />
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.psd,.mp4,.mov,.mp3,.wav,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.webm,.ogg"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadAttachment(f);
                    }}
                  />
                </label>

                {recordingMode ? (
                  <button
                    type="button"
                    onClick={stopMediaRecording}
                    className="px-2.5 py-2 rounded-xl bg-red-600 text-white font-bold flex items-center gap-1 cursor-pointer animate-pulse"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Stop {recordingMode}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => startMediaRecording('audio')}
                      title="Record Voice Message"
                      className="p-2 rounded-xl bg-black/50 hover:bg-white/5 border border-amber-800/50 text-amber-300 cursor-pointer"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startMediaRecording('video')}
                      title="Record Short Video Note"
                      className="p-2 rounded-xl bg-black/50 hover:bg-white/5 border border-amber-800/50 text-amber-300 cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </>
                )}

                <input
                  type="text"
                  placeholder={
                    activeChannelType === 'ho_broadcast' && chatSession.roleType !== 'main_admin'
                      ? 'Only Main Admin / HO can send Head Office Broadcasts...'
                      : 'Write a real-time message...'
                  }
                  disabled={activeChannelType === 'ho_broadcast' && chatSession.roleType !== 'main_admin'}
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  className="flex-1 min-w-[160px] min-h-[38px] px-3 py-1.5 bg-black/60 border border-amber-900/50 rounded-xl text-amber-100 focus:outline-none focus:border-amber-400"
                />

                <button
                  type="submit"
                  disabled={sending || (activeChannelType === 'ho_broadcast' && chatSession.roleType !== 'main_admin')}
                  className="min-h-[38px] px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}

      {/* FORWARD MESSAGE MODAL */}
      {forwardingMsg && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#241208] border border-amber-500/60 rounded-2xl max-w-md w-full p-5 space-y-3 text-xs text-amber-50">
            <h4 className="font-black text-sm text-amber-200">Forward Message</h4>
            <p className="bg-black/40 p-2.5 rounded-lg border border-amber-900/40 text-amber-100/90">
              {forwardingMsg.content.slice(0, 120)}
            </p>
            <select
              value={forwardTargetId}
              onChange={(e) => setForwardTargetId(e.target.value)}
              className="w-full px-3 py-2 bg-black/60 border border-amber-800/60 rounded-xl text-amber-100"
            >
              {hierarchicalChannels.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForwardingMsg(null)}
                className="px-3 py-1.5 rounded-lg bg-black/50 text-amber-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = hierarchicalChannels.find((c) => c.id === forwardTargetId) || hierarchicalChannels[0];
                  await sendNetworkMessage({
                    channelId: target.id,
                    channelType: target.channelType,
                    level: target.level,
                    content: `[Forwarded from ${forwardingMsg.senderName}]: ${forwardingMsg.content}`,
                    mediaKind: forwardingMsg.mediaKind,
                    attachmentId: forwardingMsg.attachmentId,
                    forwardedFromId: forwardingMsg.id
                  });
                  setForwardingMsg(null);
                }}
                className="px-4 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-bold cursor-pointer"
              >
                Forward Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE WEBRTC AUDIO/VIDEO CALL MODAL */}
      {callOpen && callPartner && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#241208] border-2 border-amber-500 rounded-2xl max-w-2xl w-full p-5 text-amber-50 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-amber-900/40 pb-3">
              <div>
                <h3 className="font-bold text-amber-200 text-base flex items-center gap-2">
                  {callKind === 'video' ? <Video className="w-5 h-5 text-emerald-400" /> : <Phone className="w-5 h-5 text-emerald-400" />}
                  <span>Live WebRTC {callKind === 'video' ? 'Video' : 'Voice'} Call — {callPartner.name}</span>
                </h3>
                <p className="text-xs text-amber-300/80">{callStatus}</p>
              </div>
              <button
                type="button"
                onClick={() => endWebRtcCall(true)}
                className="text-amber-300 hover:text-white px-2 py-1 rounded bg-black/40 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative bg-black rounded-xl overflow-hidden aspect-video border border-amber-700/40">
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 text-[10px] bg-black/70 px-2 py-0.5 rounded text-amber-200">
                  You ({chatSession?.fullName})
                </span>
              </div>
              <div className="relative bg-stone-950 rounded-xl overflow-hidden aspect-video border border-amber-700/40">
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 text-[10px] bg-black/70 px-2 py-0.5 rounded text-amber-200">
                  Remote ({callPartner.name})
                </span>
              </div>
            </div>

            <details className="text-[11px] text-amber-300/80 bg-black/35 p-2.5 rounded-xl border border-amber-900/40">
              <summary className="cursor-pointer font-semibold">Network Connectivity Info (STUN / Optional TURN)</summary>
              <p className="mt-1">
                Signaling is routed live over KECT WebSocket (<span className="font-mono">/ws/kect-chat</span>) using Google STUN by default. Set <span className="font-mono">VITE_WEBRTC_TURN_URL</span> if calling across strict corporate/symmetrical NAT firewalls.
              </p>
            </details>

            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  const next = !isMicMuted;
                  setIsMicMuted(next);
                  localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !next));
                }}
                className={`p-3 rounded-full text-white cursor-pointer ${isMicMuted ? 'bg-red-600' : 'bg-stone-800 hover:bg-stone-700'}`}
              >
                {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              {callKind === 'video' && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !isCamMuted;
                    setIsCamMuted(next);
                    localStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = !next));
                  }}
                  className={`p-3 rounded-full text-white cursor-pointer ${isCamMuted ? 'bg-red-600' : 'bg-stone-800 hover:bg-stone-700'}`}
                >
                  {isCamMuted ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => endWebRtcCall(true)}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Call</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
