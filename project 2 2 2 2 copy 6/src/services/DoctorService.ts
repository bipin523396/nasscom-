// Define types for the doctor service
type ConsultationType = 'in-person' | 'teleconsultation' | 'video' | 'audio';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  email: string;
  imageUrl: string;
  availableDates: string[];
  qualifications: string[];
  experience: number;
  languages: string[];
  bio: string;
  rating: number;
  phone: string;
  consultationTypes: ConsultationType[];
  fees: number;
  isActive: boolean;
}

const STORAGE_KEY = 'doctors_data';

export class DoctorService {
  private async fetchWithTimeout(url: string, options: RequestInit = {}, timeout = 3000): Promise<Response> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(id);
      return response;
    } catch (error) {
      clearTimeout(id);
      throw error;
    }
  }

  async getAllDoctors(useFallback = true): Promise<Doctor[]> {
    try {
      const response = await this.fetchWithTimeout('http://localhost:5001/api/medical/doctors', {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Save to localStorage as fallback for next time
      if (Array.isArray(data)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
      
      return data || [];
    } catch (error) {
      console.warn('Failed to fetch doctors from API, using fallback:', error);
      
      if (useFallback) {
        try {
          const storedData = localStorage.getItem(STORAGE_KEY);
          if (storedData) {
            return JSON.parse(storedData);
          }
        } catch (e) {
          console.error('Error loading doctors from localStorage:', e);
        }
      }
      
      return [];
    }
  }

  async getDoctorById(id: string): Promise<Doctor | null> {
    try {
      const doctors = await this.getAllDoctors();
      return doctors.find(doctor => doctor.id === id) || null;
    } catch (error) {
      console.error('Error fetching doctor by ID:', error);
      return null;
    }
  }
  
  async saveDoctor(doctorData: Omit<Doctor, 'id' | 'isActive'> & { isActive?: boolean }, useFallback = true): Promise<Doctor> {
    // Create new doctor with proper typing and defaults
    const newDoctor: Doctor = {
      id: Date.now().toString(),
      name: doctorData.name,
      specialty: doctorData.specialty,
      email: doctorData.email,
      isActive: doctorData.isActive !== undefined ? doctorData.isActive : true,
      consultationTypes: this.normalizeConsultationTypes(doctorData.consultationTypes),
      availableDates: Array.isArray(doctorData.availableDates) ? doctorData.availableDates : [],
      qualifications: Array.isArray(doctorData.qualifications) ? doctorData.qualifications : [],
      languages: Array.isArray(doctorData.languages) ? doctorData.languages : [],
      rating: typeof doctorData.rating === 'number' ? doctorData.rating : 0,
      experience: typeof doctorData.experience === 'number' ? doctorData.experience : 0,
      fees: typeof doctorData.fees === 'number' ? doctorData.fees : 0,
      imageUrl: typeof doctorData.imageUrl === 'string' ? doctorData.imageUrl : '',
      bio: typeof doctorData.bio === 'string' ? doctorData.bio : '',
      phone: typeof doctorData.phone === 'string' ? doctorData.phone : ''
    };

    try {
      const response = await this.fetchWithTimeout('http://localhost:5001/api/medical/doctors', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(doctorData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.doctor || newDoctor;
    } catch (error) {
      console.warn('Failed to save doctor to API, using fallback:', error);
      
      if (useFallback) {
        try {
          const doctors = await this.getAllDoctors(false);
          doctors.push(newDoctor);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(doctors));
          console.log('Saved doctor to localStorage:', newDoctor);
          return newDoctor;
        } catch (e) {
          console.error('Error saving doctor to localStorage:', e);
          throw new Error('Failed to save doctor. Please check your connection and try again.');
        }
      }
      
      throw new Error('Failed to save doctor. Please check your connection and try again.');
    }
  }

  private normalizeConsultationTypes(types: unknown): ConsultationType[] {
    if (!Array.isArray(types)) {
      return ['teleconsultation'];
    }
    
    return types
      .filter((type): type is string => typeof type === 'string')
      .map(type => {
        const normalized = type.toLowerCase().trim() as ConsultationType;
        return ['in-person', 'teleconsultation', 'video', 'audio'].includes(normalized)
          ? normalized
          : 'teleconsultation';
      });
  }
}

// Create singleton instance
export const doctorService = new DoctorService();

// Initialize with default data if needed
const initializeDefaultDoctors = async () => {
  const doctors = await doctorService.getAllDoctors();
  if (doctors.length === 0) {
    console.log('Initializing with default doctors...');
    // Add some default doctors if needed
  }
};

// Initialize when the module loads
initializeDefaultDoctors().catch(console.error);
