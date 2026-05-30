import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User, Video, Phone } from 'lucide-react';
import TelehealthCall from '../components/TelehealthCall';
import { doctorService } from '../services/DoctorService';

interface AppointmentDetails {
  id: string;
  doctorId: string;
  patientId: string;
  date: string;
  time: string;
  type: 'in-person' | 'teleconsultation' | 'video' | 'audio';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
}

const TelehealthSessionPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  
  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showCall, setShowCall] = useState<boolean>(false);
  const [callActive, setCallActive] = useState<boolean>(false);
  const [callEnded, setCallEnded] = useState(false);
  const [doctorName, setDoctorName] = useState<string>('Dr. Smith'); // Default doctor name
  const [networkTestComplete, setNetworkTestComplete] = useState(false);
  const [networkStatus, setNetworkStatus] = useState<{
    latency: number;
    download: number;
    upload: number;
    suitable: boolean;
  }>({ latency: 0, download: 0, upload: 0, suitable: false });
  
  // Removed unused patientId since it's not being used
  
  // Fetch appointment details
  useEffect(() => {
    const fetchAppointmentDetails = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, this would fetch from an API
        // For now, we'll simulate fetching from our mock data
        // First, let's get the appointments from localStorage if available
        
        // Mock appointment data
        const mockAppointment: AppointmentDetails = {
          id: appointmentId || 'appt-123',
          doctorId: 'doc-123',
          patientId: 'patient-123',
          date: '2023-05-15',
          time: '14:30',
          type: 'video',
          status: 'scheduled'
        };
        
        // Set the appointment data
        setAppointment(mockAppointment);
        
        // Set doctor name
        try {
          const doctor = await doctorService.getDoctorById(mockAppointment.doctorId);
          if (doctor && 'name' in doctor) {
            setDoctorName(doctor.name);
          }
        } catch (err) {
          console.warn('Could not fetch doctor details:', err);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching appointment details:', err);
        setError('Failed to load appointment details. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchAppointmentDetails();
  }, [appointmentId]);
  
  // Simulate network test
  const runNetworkTest = () => {
    setLoading(true);
    
    // In a real implementation, this would actually test network conditions
    setTimeout(() => {
      // Simulate network test results
      const testResults = {
        latency: Math.floor(Math.random() * 200) + 50, // 50-250ms
        download: Math.floor(Math.random() * 10) + 5, // 5-15 Mbps
        upload: Math.floor(Math.random() * 5) + 2, // 2-7 Mbps
        suitable: true // Determined based on thresholds
      };
      
      // Check if network conditions are suitable
      if (testResults.latency > 300 || testResults.download < 3 || testResults.upload < 1) {
        testResults.suitable = false;
      }
      
      setNetworkStatus(testResults);
      setNetworkTestComplete(true);
      setLoading(false);
    }, 2000);
  };
  
  const handleEndCall = () => {
    setCallActive(false);
    setShowCall(false);
    setCallEnded(true);
  };

  // Function to start the call - now properly used in the JSX
  const startCall = () => {
    setCallActive(true);
    setShowCall(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  // If call is active, show the telehealth interface
  if (showCall && appointment && callActive) {
    return (
      <div className="fixed inset-0 z-50 bg-black">
        <TelehealthCall
          appointmentId={appointment.id}
          doctorId={appointment.doctorId}
          patientId={appointment.patientId}
          isDoctor={false} // This should be determined by user role
          appointmentTime={`${appointment.date} ${appointment.time}`}
          appointmentType={appointment.type === 'video' ? 'video' : 'audio'}
          onEndCall={handleEndCall}
        />
      </div>
    );
  }

  // If call ended, show summary
  if (callEnded && appointment) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Call Ended</h1>
            <p className="mt-2 text-gray-600">Your telehealth session has been completed.</p>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Appointment Summary
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6 space-y-4">
              <div className="flex items-start">
                <User className="text-blue-500 mr-3 mt-1" size={20} />
                <div>
                  <p className="text-sm text-gray-500">Doctor</p>
                  <p className="font-medium">{doctorName}</p>
                </div>
              </div>
            
              <div className="flex items-start mb-3">
                <Calendar className="text-blue-500 mr-3 mt-1" size={20} />
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">{appointment.date}</p>
                </div>
                <p className="font-medium">{appointment.time}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              {appointment.type === 'video' ? (
                <Video className="text-blue-500 mr-3 mt-1" size={20} />
              ) : (
                <Phone className="text-blue-500 mr-3 mt-1" size={20} />
              )}
              <div>
                <p className="text-sm text-gray-500">Consultation Type</p>
                <p className="font-medium capitalize">{appointment.type} call</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/appointments')}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Return to Appointments
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  // Pre-call setup and network test
  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <button 
              onClick={() => navigate(-1)}
              className="mr-4 text-gray-500 hover:text-gray-700"
              aria-label="Go back to previous page"
              title="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-semibold text-gray-900">Telehealth Session</h1>
          </div>
        </div>
      </header>
      
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Appointment details */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Appointment Details</h2>
            
            {appointment && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start">
                  <User className="text-blue-500 mr-3 mt-1" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Doctor</p>
                    <p className="font-medium">{doctorName}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Calendar className="text-blue-500 mr-3 mt-1" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{appointment.date}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Clock className="text-blue-500 mr-3 mt-1" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-medium">{appointment.time}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  {appointment.type === 'video' ? (
                    <Video className="text-blue-500 mr-3 mt-1" size={20} />
                  ) : (
                    <Phone className="text-blue-500 mr-3 mt-1" size={20} />
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Consultation Type</p>
                    <p className="font-medium capitalize">{appointment.type} call</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Network test */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Connection Test</h2>
            
            {!networkTestComplete ? (
              <div>
                <p className="text-gray-600 mb-4">
                  Before starting your telehealth session, we recommend testing your internet connection to ensure the best experience.
                </p>
                
                <button 
                  onClick={runNetworkTest}
                  disabled={loading}
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-300"
                >
                  {loading ? (
                    <>
                      <span className="inline-block animate-spin mr-2">⟳</span>
                      Testing Connection...
                    </>
                  ) : (
                    'Test Connection'
                  )}
                </button>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Latency</p>
                    <p className="text-xl font-semibold">{networkStatus.latency} ms</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {networkStatus.latency < 100 ? 'Excellent' : 
                       networkStatus.latency < 200 ? 'Good' : 
                       networkStatus.latency < 300 ? 'Fair' : 'Poor'}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Download Speed</p>
                    <p className="text-xl font-semibold">{networkStatus.download} Mbps</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {networkStatus.download > 10 ? 'Excellent' : 
                       networkStatus.download > 5 ? 'Good' : 
                       networkStatus.download > 3 ? 'Fair' : 'Poor'}
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-500 mb-1">Upload Speed</p>
                    <p className="text-xl font-semibold">{networkStatus.upload} Mbps</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {networkStatus.upload > 5 ? 'Excellent' : 
                       networkStatus.upload > 3 ? 'Good' : 
                       networkStatus.upload > 1 ? 'Fair' : 'Poor'}
                    </p>
                  </div>
                </div>
                
                {networkStatus.suitable ? (
                  <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">Your connection is suitable for a telehealth call</h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>You should have a good quality experience during your telehealth session.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-yellow-800">Your connection may not be optimal</h3>
                        <div className="mt-2 text-sm text-yellow-700">
                          <p>You may experience some issues during your telehealth session. Consider the following:</p>
                          <ul className="list-disc pl-5 mt-1">
                            <li>Connect to a stronger WiFi signal or use a wired connection</li>
                            <li>Close other applications that might be using your internet connection</li>
                            <li>Consider switching to an audio-only call if video quality is poor</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <button 
                  onClick={runNetworkTest}
                  className="text-blue-600 underline mr-4 hover:text-blue-800"
                >
                  Run Test Again
                </button>
              </div>
            )}
          </div>
          
          {/* Start call */}
          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
              <div className="mb-4 sm:mb-0">
                <h2 className="text-lg font-medium text-gray-900">Ready to start?</h2>
                <p className="text-gray-600">
                  {appointment?.type === 'video' ? 
                    'Make sure your camera and microphone are working properly.' : 
                    'Make sure your microphone is working properly.'}
                </p>
              </div>
              
              <button
                onClick={startCall}
                disabled={callActive}
                className={`flex items-center justify-center w-full px-6 py-3 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
                  callActive 
                    ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' 
                    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                }`}
                aria-label={callActive ? 'Call in progress' : 'Start video call'}
              >
                {appointment?.type === 'video' ? (
                  <>
                    <Video size={20} className="mr-2" />
                    Start Video Call
                  </>
                ) : (
                  <>
                    <Phone size={20} className="mr-2" />
                    Start Audio Call
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TelehealthSessionPage;