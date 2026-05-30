import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, X, Check, RefreshCw, Video, Phone } from 'lucide-react';
import { doctorService } from '../services/DoctorService';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  imageUrl: string;
  availableDates: string[];
  qualifications: string[];
  experience: number; // years of experience
  languages: string[];
  bio: string;
  rating: number;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  type: 'in-person' | 'teleconsultation' | 'video' | 'audio';
}

const AppointmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [appointmentType, setAppointmentType] = useState<'in-person' | 'teleconsultation' | 'video' | 'audio'>('in-person');
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'book' | 'upcoming' | 'past'>('book');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('');
  const [languageFilter, setLanguageFilter] = useState<string>('');
  const [appointmentReasonText, setAppointmentReasonText] = useState<string>('');
  const [appointmentReason, setAppointmentReason] = useState<string>('');
  const [needsTranslator, setNeedsTranslator] = useState<boolean>(false);
  const [hasCaregiverJoining, setHasCaregiverJoining] = useState<boolean>(false);
  const [emailReminders, setEmailReminders] = useState<boolean>(true);
  const [smsReminders, setSmsReminders] = useState<boolean>(false);
  
  // Get doctors from DoctorService
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  
  // Load doctors from service when component mounts
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const loadedDoctors = await doctorService.getAllDoctors();
        console.log('Loaded doctors for appointments page:', loadedDoctors);
        
        // Ensure each doctor has the availableDates property
        const processedDoctors = loadedDoctors.map(doctor => {
          if (!doctor.availableDates || !Array.isArray(doctor.availableDates) || doctor.availableDates.length === 0) {
            // If availableDates is missing or not an array, set a default
            const today = new Date();
            const availableDates = [];
            
            // Generate 7 days of available dates starting from today
            for (let i = 0; i < 7; i++) {
              const date = new Date(today);
              date.setDate(today.getDate() + i);
              availableDates.push(date.toISOString().split('T')[0]); // Format as YYYY-MM-DD
            }
            
            return { ...doctor, availableDates };
          }
          return doctor;
        });
        
        setDoctors(processedDoctors);
      } catch (error) {
        console.error('Error loading doctors:', error);
        setDoctors([]);
      }
    };
    fetchDoctors();
  }, []);
  
  // Initialize appointments state
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  // Load appointments from localStorage when component mounts
  useEffect(() => {
    try {
      console.log('Checking localStorage for appointments...');
      const storedAppointments = localStorage.getItem('appointments');
      
      if (storedAppointments) {
        console.log('Found appointments in localStorage');
        try {
          const parsedAppointments = JSON.parse(storedAppointments);
          console.log('Successfully parsed appointments:', parsedAppointments);
          console.log('Upcoming appointments count:', parsedAppointments.filter(app => app.status === 'upcoming').length);
          
          // Ensure all appointments have valid status values
          const validatedAppointments = parsedAppointments.map(app => {
            // If status is missing or invalid, set it to 'upcoming'
            if (!app.status || !['upcoming', 'completed', 'cancelled'].includes(app.status)) {
              console.log(`Fixing invalid status for appointment ${app.id}`);
              return { ...app, status: 'upcoming' };
            }
            return app;
          });
          
          setAppointments(validatedAppointments);
          
          // If we had to fix any appointments, save them back to localStorage
          if (JSON.stringify(validatedAppointments) !== storedAppointments) {
            console.log('Saving fixed appointments back to localStorage');
            localStorage.setItem('appointments', JSON.stringify(validatedAppointments));
          }
        } catch (parseError) {
          console.error('Error parsing appointments from localStorage:', parseError);
          initializeWithMockData();
        }
      } else {
        console.log('No appointments found in localStorage, using mock data');
        initializeWithMockData();
      }
    } catch (e) {
      console.error('Error accessing localStorage:', e);
      // If error, use empty array
      setAppointments([]);
    }
  }, []);
  
  // Helper function to initialize with mock data
  const initializeWithMockData = () => {
    // If no appointments in localStorage, use mock data
    const mockAppointments = [
      {
        id: 'app1',
        doctorId: 'doc1',
        doctorName: 'Dr. Sarah Johnson',
        date: '2024-07-20',
        time: '10:00 AM',
        status: 'upcoming',
        type: 'in-person'
      },
      {
        id: 'app2',
        doctorId: 'doc2',
        doctorName: 'Dr. Michael Chen',
        date: '2024-07-03',
        time: '2:30 PM',
        status: 'completed',
        type: 'teleconsultation'
      },
      {
        id: 'app3',
        doctorId: 'doc3',
        doctorName: 'Dr. Emily Patel',
        date: '2024-06-20',
        time: '9:15 AM',
        status: 'cancelled',
        type: 'teleconsultation'
      },
      {
        id: 'app4',
        doctorId: 'doc4',
        doctorName: 'Dr. James Wilson',
        date: '2024-07-25',
        time: '11:30 AM',
        status: 'upcoming',
        type: 'video'
      },
      {
        id: 'app5',
        doctorId: 'doc5',
        doctorName: 'Dr. Olivia Rodriguez',
        date: '2024-07-22',
        time: '3:00 PM',
        status: 'upcoming',
        type: 'audio'
      }
    ];
    
    console.log('Setting mock appointments:', mockAppointments);
    console.log('Upcoming mock appointments:', mockAppointments.filter(app => app.status === 'upcoming').length);
    
    setAppointments(mockAppointments);
    
    // Also save mock data to localStorage for future use
    try {
      localStorage.setItem('appointments', JSON.stringify(mockAppointments));
      console.log('Mock appointments saved to localStorage');
    } catch (saveError) {
      console.error('Error saving mock appointments to localStorage:', saveError);
    }
  };
  
  // Generate time slots
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM
    
    for (let hour = startHour; hour <= endHour; hour++) {
      const time = `${hour % 12 === 0 ? 12 : hour % 12}:00 ${hour < 12 ? 'AM' : 'PM'}`;
      slots.push({ time, available: Math.random() > 0.3 }); // Randomly make some slots unavailable
      
      if (hour < endHour) {
        const halfHourTime = `${hour % 12 === 0 ? 12 : hour % 12}:30 ${hour < 12 ? 'AM' : 'PM'}`;
        slots.push({ halfHourTime, available: Math.random() > 0.3 });
      }
    }
    
    return slots;
  };
  
  const timeSlots = generateTimeSlots();
  
  // Format date for display
  const formatDate = (dateString: string): string => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
  
  // Handle doctor selection
  const handleDoctorSelect = (doctor: Doctor) => {
    // Ensure the doctor has availableDates property
    if (!doctor.availableDates || !Array.isArray(doctor.availableDates)) {
      // If availableDates is missing or not an array, set a default
      const today = new Date();
      const availableDates = [];
      
      // Generate 7 days of available dates starting from today
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        availableDates.push(date.toISOString().split('T')[0]); // Format as YYYY-MM-DD
      }
      
      doctor = { ...doctor, availableDates };
    }
    
    setSelectedDoctor(doctor);
    setSelectedDate('');
    setSelectedTime('');
    setBookingStep(2);
  };
  
  // Handle date selection
  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime('');
    setBookingStep(3);
  };
  
  // Handle time selection
  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setBookingStep(4);
  };
  
  // Handle appointment type selection
  const handleTypeSelect = (type: 'in-person' | 'teleconsultation' | 'video' | 'audio') => {
    setAppointmentType(type);
  };
  
  // Save appointments to localStorage
  useEffect(() => {
    try {
      console.log('Saving appointments to localStorage:', appointments);
      localStorage.setItem('appointments', JSON.stringify(appointments));
      
      // Verify the save was successful by reading it back
      const savedAppointments = localStorage.getItem('appointments');
      if (savedAppointments) {
        const parsed = JSON.parse(savedAppointments);
        console.log('Verified saved appointments:', parsed);
        console.log('Upcoming appointments count:', parsed.filter(app => app.status === 'upcoming').length);
      }
    } catch (e) {
      console.error('Error saving appointments to localStorage:', e);
    }
  }, [appointments]);
  
  // Handle booking confirmation
  const handleBookAppointment = () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return;
    
    setLoading(true);
    console.log('Booking new appointment...');
    
    // Simulate API call
    setTimeout(() => {
      const newAppointment: Appointment = {
        id: `app${appointments.length + 1}`,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date: selectedDate,
        time: selectedTime,
        status: 'upcoming', // Explicitly set status to 'upcoming'
        type: appointmentType
      };
      
      console.log('Created new appointment:', newAppointment);
      
      const updatedAppointments = [...appointments, newAppointment];
      console.log('Updated appointments array:', updatedAppointments);
      console.log('Upcoming appointments count:', updatedAppointments.filter(app => app.status === 'upcoming').length);
      
      // Save to localStorage BEFORE updating state to ensure it's saved
      try {
        localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
        console.log('Saved updated appointments to localStorage');
        
        // Verify the save
        const savedData = localStorage.getItem('appointments');
        if (savedData) {
          const parsed = JSON.parse(savedData);
          console.log('Verified saved data:', parsed);
          console.log('Verified upcoming count:', parsed.filter(app => app.status === 'upcoming').length);
        }
      } catch (e) {
        console.error('Error saving appointments to localStorage:', e);
      }
      
      // Now update the state
      setAppointments(updatedAppointments);
      
      setLoading(false);
      setBookingSuccess(true);
      
      // Reset after 3 seconds
      setTimeout(() => {
        setBookingSuccess(false);
        setSelectedDoctor(null);
        setSelectedDate('');
        setSelectedTime('');
        setBookingStep(1);
        setActiveTab('upcoming');
      }, 3000);
    }, 1500);
  };
  
  // Handle appointment cancellation with confirmation
  const handleCancelAppointment = (appointmentId: string) => {
    // Ask for confirmation before cancelling
    const confirmCancel = window.confirm('Are you sure you want to cancel this appointment? This action cannot be undone.');
    
    if (confirmCancel) {
      console.log('Cancelling appointment:', appointmentId);
      const updatedAppointments = appointments.map(app => 
        app.id === appointmentId ? { ...app, status: 'cancelled' } : app
      );
      console.log('Updated appointments after cancellation:', updatedAppointments);
      setAppointments(updatedAppointments);
    } else {
      console.log('Appointment cancellation was aborted by user');
    }
  };
  
  // Handle permanent appointment deletion
  const handleDeleteAppointment = (appointmentId: string) => {
    // Ask for confirmation before permanent deletion
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this appointment? This action cannot be undone.');
    
    if (confirmDelete) {
      console.log('Permanently deleting appointment:', appointmentId);
      const updatedAppointments = appointments.filter(app => app.id !== appointmentId);
      console.log('Updated appointments after deletion:', updatedAppointments);
      setAppointments(updatedAppointments);
      
      // Save immediately to localStorage to ensure persistence
      try {
        localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
        console.log('Saved updated appointments to localStorage after deletion');
      } catch (e) {
        console.error('Error saving appointments to localStorage after deletion:', e);
      }
    } else {
      console.log('Appointment deletion was aborted by user');
    }
  };
  
  // Handle appointment rescheduling
  const handleRescheduleAppointment = (appointmentId: string) => {
    // In a real app, this would open a reschedule modal
    // For now, we'll just log it
    console.log('Reschedule appointment:', appointmentId);
  };
  
  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-2">Appointments</h1>
        <p className="text-gray-600">
          Book, manage, and track your medical appointments all in one place.
        </p>
      </div>
      
      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-8">
        <div className="border-b">
          <div className="flex">
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'book'
                  ? 'border-b-2 border-blue-900 text-blue-900'
                  : 'text-gray-500 hover:text-blue-900'
              }`}
              onClick={() => setActiveTab('book')}
            >
              Book Appointment
            </button>
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'upcoming'
                  ? 'border-b-2 border-blue-900 text-blue-900'
                  : 'text-gray-500 hover:text-blue-900'
              }`}
              onClick={() => setActiveTab('upcoming')}
            >
              Upcoming Appointments
            </button>
            <button
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'past'
                  ? 'border-b-2 border-blue-900 text-blue-900'
                  : 'text-gray-500 hover:text-blue-900'
              }`}
              onClick={() => setActiveTab('past')}
            >
              Past Appointments
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {/* Book Appointment Tab */}
          {activeTab === 'book' && (
            <div>
              {bookingSuccess ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 animate-fadeIn">
                  <div className="flex items-center">
                    <div className="bg-green-100 rounded-full p-2 mr-4">
                      <Check className="text-green-600 w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-800">Appointment Booked Successfully!</h3>
                      <p className="text-green-700">
                        Your appointment with {selectedDoctor?.name} on {formatDate(selectedDate)} at {selectedTime} has been confirmed.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  {/* Step 1: Select Doctor */}
                  {bookingStep === 1 && (
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-4">Select a Doctor</h2>
                      
                      {/* Filters */}
                      <div className="bg-gray-50 p-4 rounded-lg mb-6">
                        <h3 className="text-lg font-medium text-blue-800 mb-3">Filter Options</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Specialty</label>
                            <select 
                              className="w-full p-2 border border-gray-300 rounded-md"
                              value={specialtyFilter}
                              onChange={(e) => setSpecialtyFilter(e.target.value)}
                            >
                              <option value="">All Specialties</option>
                              <option value="Cardiologist">Cardiologist</option>
                              <option value="Neurologist">Neurologist</option>
                              <option value="Pediatrician">Pediatrician</option>
                              <option value="Dermatologist">Dermatologist</option>
                              <option value="Psychiatrist">Psychiatrist</option>
                              <option value="Orthopedic Surgeon">Orthopedic Surgeon</option>
                              <option value="Endocrinologist">Endocrinologist</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                            <select 
                              className="w-full p-2 border border-gray-300 rounded-md"
                              value={languageFilter}
                              onChange={(e) => setLanguageFilter(e.target.value)}
                            >
                              <option value="">All Languages</option>
                              <option value="English">English</option>
                              <option value="Spanish">Spanish</option>
                              <option value="Mandarin">Mandarin</option>
                              <option value="Hindi">Hindi</option>
                              <option value="French">French</option>
                              <option value="Portuguese">Portuguese</option>
                              <option value="Korean">Korean</option>
                              <option value="Igbo">Igbo</option>
                              <option value="Gujarati">Gujarati</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {doctors
                          .filter(doctor => !specialtyFilter || doctor.specialty === specialtyFilter)
                          .filter(doctor => !languageFilter || doctor.languages.includes(languageFilter))
                          .map((doctor) => (
                          <div 
                            key={doctor.id} 
                            className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 cursor-pointer"
                            onClick={() => handleDoctorSelect(doctor)}
                          >
                            <div className="flex items-center mb-3">
                              <img 
                                src={doctor.imageUrl} 
                                alt={doctor.name} 
                                className="w-16 h-16 rounded-full object-cover border-2 border-blue-900"
                              />
                              <div className="ml-4">
                                <h3 className="text-lg font-semibold text-blue-900">{doctor.name}</h3>
                                <p className="text-gray-600">{doctor.specialty}</p>
                                <div className="flex items-center mt-1">
                                  <span className="text-yellow-500">★</span>
                                  <span className="text-sm ml-1">{doctor.rating}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="mb-3">
                              <p className="text-sm text-gray-700">{doctor.bio}</p>
                            </div>
                            
                            <div className="mb-3">
                              <p className="text-sm font-medium">Qualifications: {doctor.qualifications.join(', ')}</p>
                              <p className="text-sm">Experience: {doctor.experience} years</p>
                              <p className="text-sm">Languages: {doctor.languages.join(', ')}</p>
                            </div>
                            
                            <div className="flex gap-2">
                              <button 
                                className="flex-1 bg-blue-900 text-white py-2 rounded-md hover:bg-blue-800 transition-colors"
                              >
                                Select & View Schedule
                              </button>
                              <button 
                                className="flex items-center justify-center bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/doctor-contact/${doctor.id}`);
                                }}
                              >
                                <Phone size={18} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Step 2: Select Date */}
                  {bookingStep === 2 && selectedDoctor && (
                    <div>
                      <div className="flex items-center mb-4">
                        <button 
                          onClick={() => setBookingStep(1)}
                          className="text-blue-900 hover:text-blue-700 mr-2"
                        >
                          ← Back
                        </button>
                        <h2 className="text-xl font-semibold text-gray-900">Select a Date</h2>
                      </div>
                      
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <img 
                            src={selectedDoctor.imageUrl} 
                            alt={selectedDoctor.name} 
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-900"
                          />
                          <div className="ml-4">
                            <h3 className="text-lg font-semibold text-blue-900">{selectedDoctor.name}</h3>
                            <p className="text-gray-600">{selectedDoctor.specialty}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {selectedDoctor && selectedDoctor.availableDates && Array.isArray(selectedDoctor.availableDates) && selectedDoctor.availableDates.length > 0 ? (
                          selectedDoctor.availableDates.map((date) => (
                            <div 
                              key={date} 
                              className={`p-4 border rounded-lg cursor-pointer text-center ${selectedDate === date ? 'bg-blue-900 text-white' : 'hover:bg-blue-50'}`}
                              onClick={() => handleDateSelect(date)}
                            >
                              <Calendar className="mx-auto mb-2" size={20} />
                              <p className="font-medium">{formatDate(date)}</p>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-4 p-4 text-center text-gray-500">
                            <p>No available dates found for this doctor. Please select another doctor.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Step 3: Select Time */}
                  {bookingStep === 3 && selectedDoctor && selectedDate && (
                    <div>
                      <div className="flex items-center mb-4">
                        <button 
                          onClick={() => setBookingStep(2)}
                          className="text-blue-900 hover:text-blue-700 mr-2"
                        >
                          ← Back
                        </button>
                        <h2 className="text-xl font-semibold text-gray-900">Select a Time</h2>
                      </div>
                      
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <img 
                            src={selectedDoctor.imageUrl} 
                            alt={selectedDoctor.name} 
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-900"
                          />
                          <div className="ml-4">
                            <h3 className="text-lg font-semibold text-blue-900">{selectedDoctor.name}</h3>
                            <p className="text-gray-600">{formatDate(selectedDate)}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {timeSlots.map((slot, index) => (
                          <div 
                            key={index} 
                            className={`p-4 border rounded-lg text-center ${!slot.available ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : selectedTime === slot.time ? 'bg-blue-900 text-white' : 'hover:bg-blue-50 cursor-pointer'}`}
                            onClick={() => slot.available && handleTimeSelect(slot.time)}
                          >
                            <Clock className="mx-auto mb-2" size={20} />
                            <p className="font-medium">{slot.time}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Step 4: Confirm Booking */}
                  {bookingStep === 4 && selectedDoctor && selectedDate && selectedTime && (
                    <div>
                      <div className="flex items-center mb-4">
                        <button 
                          onClick={() => setBookingStep(3)}
                          className="text-blue-900 hover:text-blue-700 mr-2"
                        >
                          ← Back
                        </button>
                        <h2 className="text-xl font-semibold text-gray-900">Confirm Appointment</h2>
                      </div>
                      
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-blue-900 mb-4">Appointment Details</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div className="flex items-center">
                            <User className="text-blue-900 mr-3" size={20} />
                            <div>
                              <p className="text-sm text-gray-600">Doctor</p>
                              <p className="font-medium">{selectedDoctor.name}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center">
                            <Calendar className="text-blue-900 mr-3" size={20} />
                            <div>
                              <p className="text-sm text-gray-600">Date</p>
                              <p className="font-medium">{formatDate(selectedDate)}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center">
                            <Clock className="text-blue-900 mr-3" size={20} />
                            <div>
                              <p className="text-sm text-gray-600">Time</p>
                              <p className="font-medium">{selectedTime}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mb-6">
                          <h4 className="text-md font-semibold text-blue-900 mb-2">Appointment Type</h4>
                          <div className="flex flex-wrap gap-2">
                            <button 
                              className={`px-4 py-2 rounded-md ${appointmentType === 'in-person' ? 'bg-blue-900 text-white' : 'bg-white border hover:bg-blue-50'}`}
                              onClick={() => handleTypeSelect('in-person')}
                            >
                              In-Person Visit
                            </button>
                            <button 
                              className={`px-4 py-2 rounded-md ${appointmentType === 'teleconsultation' ? 'bg-blue-900 text-white' : 'bg-white border hover:bg-blue-50'}`}
                              onClick={() => handleTypeSelect('teleconsultation')}
                            >
                              Teleconsultation
                            </button>
                            <button 
                              className={`px-4 py-2 rounded-md ${appointmentType === 'video' ? 'bg-blue-900 text-white' : 'bg-white border hover:bg-blue-50'}`}
                              onClick={() => handleTypeSelect('video')}
                            >
                              Video Call
                            </button>
                            <button 
                              className={`px-4 py-2 rounded-md ${appointmentType === 'audio' ? 'bg-blue-900 text-white' : 'bg-white border hover:bg-blue-50'}`}
                              onClick={() => handleTypeSelect('audio')}
                            >
                              Audio Call
                            </button>
                          </div>
                        </div>
                        
                        <div className="mb-6">
                          <h4 className="text-md font-semibold text-blue-900 mb-2">Reason for Visit</h4>
                          <select 
                            className="w-full p-3 border border-gray-300 rounded-md mb-3"
                            value={appointmentReason}
                            onChange={(e) => setAppointmentReason(e.target.value)}
                          >
                            <option value="">Select primary reason</option>
                            <option value="annual">Annual check-up</option>
                            <option value="followup">Follow-up appointment</option>
                            <option value="newIssue">New health concern</option>
                            <option value="chronic">Chronic condition management</option>
                            <option value="prescription">Prescription renewal</option>
                          </select>
                          
                          <textarea 
                            className="w-full p-3 border border-gray-300 rounded-md" 
                            placeholder="Please describe your symptoms or concerns"
                            rows={3}
                            value={appointmentReasonText}
                            onChange={(e) => setAppointmentReasonText(e.target.value)}
                          />
                        </div>
                        
                        <div className="mb-6">
                          <h4 className="text-md font-semibold text-blue-900 mb-2">Special Requirements</h4>
                          <div className="space-y-2">
                            <label className="flex items-center">
                              <input 
                                type="checkbox" 
                                className="mr-2"
                                checked={needsTranslator}
                                onChange={(e) => setNeedsTranslator(e.target.checked)}
                              />
                              I need language translation services
                            </label>
                            <label className="flex items-center">
                              <input 
                                type="checkbox" 
                                className="mr-2"
                                checked={hasCaregiverJoining}
                                onChange={(e) => setHasCaregiverJoining(e.target.checked)}
                              />
                              I will have a caregiver/family member joining
                            </label>
                          </div>
                        </div>
                        
                        <div className="mb-6">
                          <h4 className="text-md font-semibold text-blue-900 mb-2">Appointment Reminders</h4>
                          <div className="space-y-2">
                            <label className="flex items-center">
                              <input 
                                type="checkbox" 
                                className="mr-2" 
                                checked={emailReminders}
                                onChange={(e) => setEmailReminders(e.target.checked)}
                              />
                              Email reminders
                            </label>
                            <label className="flex items-center">
                              <input 
                                type="checkbox" 
                                className="mr-2"
                                checked={smsReminders}
                                onChange={(e) => setSmsReminders(e.target.checked)}
                              />
                              SMS reminders
                            </label>
                          </div>
                        </div>
                        
                        <button 
                          className="w-full bg-blue-900 text-white py-3 rounded-md font-semibold hover:bg-blue-800 transition-colors flex justify-center items-center"
                          onClick={handleBookAppointment}
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <RefreshCw className="animate-spin mr-2" size={20} />
                              Processing...
                            </>
                          ) : (
                            'Confirm Appointment'
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {/* Upcoming Appointments Tab */}
          {activeTab === 'upcoming' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Appointments</h2>
              
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
                <p className="font-medium">Note: Your appointments are saved permanently and will remain visible unless you choose to delete them.</p>
              </div>
              
              {/* Debug localStorage */}
              <div className="mb-4 p-2 bg-gray-100 rounded text-xs">
                <p>Debug: {appointments.length} total appointments in state</p>
                <p>Debug: {appointments.filter(app => app.status === 'upcoming').length} upcoming appointments</p>
              </div>
              
              {appointments.filter(app => app.status === 'upcoming').length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="mx-auto mb-2" size={48} />
                  <p>You don't have any upcoming appointments.</p>
                  <button 
                    className="mt-4 text-blue-900 font-medium hover:underline"
                    onClick={() => setActiveTab('book')}
                  >
                    Book an Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments
                    .filter(app => app.status === 'upcoming')
                    .map(appointment => (
                      <div key={appointment.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold text-blue-900">{appointment.doctorName}</h3>
                            <p className="text-gray-600">{formatDate(appointment.date)} at {appointment.time}</p>
                            <div className="mt-2">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${appointment.type === 'in-person' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                {appointment.type === 'in-person' ? 'In-Person Visit' : 'Teleconsultation'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {(appointment.type === 'teleconsultation' || appointment.type === 'video' || appointment.type === 'audio') && (
                              <button 
                                onClick={() => navigate(`/telehealth/${appointment.id}`)}
                                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors flex items-center"
                              >
                                {appointment.type === 'audio' ? (
                                  <>
                                    <Phone className="w-3 h-3 mr-1" />
                                    Join Audio Call
                                  </>
                                ) : (
                                  <>
                                    <Video className="w-3 h-3 mr-1" />
                                    Join Video Call
                                  </>
                                )}
                              </button>
                            )}
                            <button 
                              onClick={() => navigate(`/doctor-contact/${appointment.doctorId}`)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors flex items-center"
                            >
                              <Phone className="w-3 h-3 mr-1" />
                              Direct Call
                            </button>
                            <button 
                              className="border border-blue-900 text-blue-900 px-3 py-1 rounded text-sm hover:bg-blue-50 transition-colors"
                              onClick={() => handleRescheduleAppointment(appointment.id)}
                            >
                              Reschedule
                            </button>
                            <button 
                              className="border border-red-500 text-red-500 px-3 py-1 rounded text-sm hover:bg-red-50 transition-colors"
                              onClick={() => handleCancelAppointment(appointment.id)}
                            >
                              Cancel
                            </button>
                            <button 
                              className="border border-gray-500 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors flex items-center"
                              onClick={() => handleDeleteAppointment(appointment.id)}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Delete Permanently
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
          
          {/* Past Appointments Tab */}
          {activeTab === 'past' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Past Appointments</h2>
              
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
                <p className="font-medium">Note: Your appointment history is saved permanently unless you choose to delete specific records.</p>
              </div>
              
              {appointments.filter(app => app.status === 'completed' || app.status === 'cancelled').length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="mx-auto mb-2" size={48} />
                  <p>You don't have any past appointments.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {appointments
                    .filter(app => app.status === 'completed' || app.status === 'cancelled')
                    .map(appointment => (
                      <div key={appointment.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{appointment.doctorName}</h3>
                            <p className="text-gray-600">{formatDate(appointment.date)} at {appointment.time}</p>
                            <div className="mt-2 flex space-x-2">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${appointment.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {appointment.status === 'completed' ? 'Completed' : 'Cancelled'}
                              </span>
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${appointment.type === 'in-person' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>
                                {appointment.type === 'in-person' ? 'In-Person Visit' : 'Teleconsultation'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {appointment.status === 'completed' && (
                              <>
                                <button className="bg-blue-900 text-white px-3 py-1 rounded text-sm hover:bg-blue-800 transition-colors">
                                  View Summary
                                </button>
                                <button className="border border-blue-900 text-blue-900 px-3 py-1 rounded text-sm hover:bg-blue-50 transition-colors">
                                  Book Follow-up
                                </button>
                              </>
                            )}
                            <button 
                              className="border border-gray-500 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-100 transition-colors flex items-center"
                              onClick={() => handleDeleteAppointment(appointment.id)}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Delete Permanently
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentsPage;