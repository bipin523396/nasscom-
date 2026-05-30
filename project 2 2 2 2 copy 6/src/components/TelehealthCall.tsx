import React, { useState, useEffect, useRef } from 'react';
import { Video, Mic, MicOff, VideoOff, PhoneOff, MessageSquare } from 'lucide-react';
import Peer, { SignalData } from 'simple-peer';
import io, { Socket } from 'socket.io-client';

// Type definitions
type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';
type CallStatus = 'idle' | 'calling' | 'in-call' | 'ended';

interface Message {
  sender: string;
  text: string;
  timestamp: Date;
}

interface TelehealthCallProps {
  appointmentId: string;
  doctorId: string;
  patientId: string;
  isDoctor: boolean;
  appointmentTime: string;
  appointmentType: 'video' | 'audio';
  onEndCall: () => void;
}

// Socket service with TypeScript support
class SocketService {
  private socket: Socket | null = null;
  private url: string;
  private options: any;

  constructor(url: string, options: any = {}) {
    this.url = url;
    this.options = {
      reconnectionAttempts: 3,
      reconnectionDelay: 1000,
      timeout: 5000,
      ...options
    };
  }

  connect(): Promise<Socket> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.url, this.options);
        
        this.socket.on('connect', () => {
          console.log('WebSocket connected');
          resolve(this.socket!);
        });
        
        this.socket.on('connect_error', (error: any) => {
          console.error('WebSocket connection error:', error);
          reject(error);
        });
      } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        reject(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

// Initialize socket service
const socketService = new SocketService('http://localhost:5001');

const TelehealthCall: React.FC<TelehealthCallProps> = ({
  appointmentId,
  isDoctor,
  onEndCall,
  appointmentType
}) => {
  // State
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<Peer.Instance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // Initialize socket connection
  useEffect(() => {
    const initSocket = async () => {
      setConnectionStatus('connecting');
      
      try {
        await socketService.connect();
        const socket = socketService.getSocket();
        
        if (socket) {
          socketRef.current = socket;
          setConnectionStatus('connected');
          
          // Set up socket event listeners
          socket.on('connect_error', (err: any) => {
            console.error('Socket connection error:', err);
            setConnectionStatus('error');
            setError('Connection error. Some features may not work.');
          });
          
          // Add other socket event handlers here
          
        }
      } catch (err) {
        console.error('Failed to connect to WebSocket:', err);
        setConnectionStatus('error');
        setError('Could not connect to the server. Please check your internet connection.');
      }
    };
    
    initSocket();
    
    // Cleanup
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, []);

  // Start media stream
  const startMediaStream = async () => {
    try {
      const constraints: MediaStreamConstraints = {
        video: appointmentType === 'video' ? true : false,
        audio: true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      streamRef.current = stream;
      setCallStatus('in-call');
      
    } catch (err) {
      console.error('Error accessing media devices:', err);
      setError('Could not access camera or microphone. Please check your permissions.');
    }
  };

  // Handle end call
  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
    
    setCallStatus('ended');
    onEndCall();
  };

  // Toggle mute
  const toggleMute = () => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  // Send chat message
  const sendMessage = () => {
    if (newMessage.trim() && socketRef.current) {
      const message: Message = {
        sender: isDoctor ? 'Doctor' : 'Patient',
        text: newMessage,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // In a real app, you would emit this to the other peer via WebSocket
      // socketRef.current.emit('chat-message', message);
    }
  };

  // Render connection status
  const renderConnectionStatus = () => {
    switch (connectionStatus) {
      case 'connecting':
        return (
          <div className="connection-status connecting">
            <div className="spinner"></div>
            <span>Connecting to call...</span>
          </div>
        );
      case 'error':
        return (
          <div className="connection-status error">
            <span>⚠️ {error || 'Connection error'}</span>
          </div>
        );
      case 'connected':
        return callStatus === 'in-call' ? (
          <div className="connection-status connected">
            <span>✓ Connected</span>
          </div>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <div className="telehealth-call-container">
      {renderConnectionStatus()}
      
      <div className="video-container">
        {/* Remote video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="remote-video"
          style={{ display: isVideoOff ? 'none' : 'block' }}
        />
        
        {/* Local video */}
        <div className="local-video-container">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="local-video"
            style={{ display: isVideoOff ? 'none' : 'block' }}
          />
        </div>
      </div>
      
      {/* Call controls */}
      <div className="call-controls">
        <button
          onClick={toggleMute}
          className={`control-button ${isMuted ? 'active' : ''}`}
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
        </button>
        
        <button
          onClick={toggleVideo}
          className={`control-button ${isVideoOff ? 'active' : ''}`}
          title={isVideoOff ? 'Show Video' : 'Hide Video'}
          aria-label={isVideoOff ? 'Show Video' : 'Hide Video'}
        >
          {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
        </button>
        
        <button
          onClick={handleEndCall}
          className="control-button end-call"
          title="End Call"
          aria-label="End Call"
        >
          <PhoneOff size={24} />
        </button>
        
        <button
          onClick={() => {}}
          className="control-button chat-button"
          title="Toggle Chat"
          aria-label="Toggle Chat"
        >
          <MessageSquare size={24} />
        </button>
      </div>
      
      <style>{`
        .telehealth-call-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background-color: #1a1a1a;
          position: relative;
        }
        
        .video-container {
          flex: 1;
          position: relative;
          background-color: #000;
          overflow: hidden;
        }
        
        .remote-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .local-video-container {
          position: absolute;
          bottom: 20px;
          right: 20px;
          width: 200px;
          height: 150px;
          border: 2px solid #fff;
          border-radius: 8px;
          overflow: hidden;
          background-color: #000;
        }
        
        .local-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .call-controls {
          display: flex;
          justify-content: center;
          gap: 16px;
          padding: 16px;
          background-color: rgba(0, 0, 0, 0.7);
        }
        
        .control-button {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: none;
          background-color: #333;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .control-button:hover {
          background-color: #555;
        }
        
        .control-button.active {
          background-color: #555;
        }
        
        .control-button.end-call {
          background-color: #e74c3c;
        }
        
        .control-button.end-call:hover {
          background-color: #c0392b;
        }
        
        .connection-status {
          position: absolute;
          top: 20px;
          left: 0;
          right: 0;
          text-align: center;
          z-index: 10;
          padding: 8px 16px;
          border-radius: 4px;
          margin: 0 auto;
          max-width: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        
        .connection-status.connecting {
          background-color: rgba(255, 193, 7, 0.2);
          color: #ffc107;
        }
        
        .connection-status.connected {
          background-color: rgba(46, 204, 113, 0.2);
          color: #2ecc71;
        }
        
        .connection-status.error {
          background-color: rgba(231, 76, 60, 0.2);
          color: #e74c3c;
        }
        
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 1s ease-in-out infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default TelehealthCall;
