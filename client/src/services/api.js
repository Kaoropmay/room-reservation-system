const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper function for making API requests
const apiRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    const defaultHeaders = {
        'Content-Type': 'application/json',
    };

    if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

// =============================================
// Auth API
// =============================================
export const authApi = {
    login: async (email, password) => {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        // Save token and user data
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    },

    register: async (userData) => {
        const data = await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getProfile: async () => {
        return apiRequest('/auth/profile');
    },

    updateProfile: async (profileData) => {
        return apiRequest('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData),
        });
    },

    changePassword: async (currentPassword, newPassword) => {
        return apiRequest('/auth/change-password', {
            method: 'PUT',
            body: JSON.stringify({ currentPassword, newPassword }),
        });
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },
};

// =============================================
// Rooms API
// =============================================
export const roomsApi = {
    getAll: async (type = null, includeInactive = false) => {
        const params = new URLSearchParams();
        if (type && type !== 'all') params.append('type', type);
        if (includeInactive) params.append('include_inactive', 'true');
        const queryString = params.toString();
        return apiRequest(`/rooms${queryString ? '?' + queryString : ''}`);
    },

    getById: async (id) => {
        return apiRequest(`/rooms/${id}`);
    },

    create: async (roomData) => {
        return apiRequest('/rooms', {
            method: 'POST',
            body: JSON.stringify(roomData),
        });
    },

    update: async (id, roomData) => {
        return apiRequest(`/rooms/${id}`, {
            method: 'PUT',
            body: JSON.stringify(roomData),
        });
    },

    delete: async (id) => {
        return apiRequest(`/rooms/${id}`, {
            method: 'DELETE',
        });
    },
};

// =============================================
// Bookings API
// =============================================
export const bookingsApi = {
    getAll: async (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        return apiRequest(`/bookings${params ? `?${params}` : ''}`);
    },

    getMyBookings: async () => {
        return apiRequest('/bookings?my_bookings=true');
    },

    getPending: async () => {
        return apiRequest('/bookings/pending');
    },

    getByRoomAndDate: async (roomId, date) => {
        return apiRequest(`/bookings/room/${roomId}/date/${date}`);
    },

    create: async (bookingData) => {
        return apiRequest('/bookings', {
            method: 'POST',
            body: JSON.stringify(bookingData),
        });
    },

    approve: async (id) => {
        return apiRequest(`/bookings/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'approved' }),
        });
    },

    reject: async (id, reason = '') => {
        return apiRequest(`/bookings/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'rejected', rejection_reason: reason }),
        });
    },

    cancel: async (id) => {
        return apiRequest(`/bookings/${id}`, {
            method: 'DELETE',
        });
    },
};

// =============================================
// Users API
// =============================================
export const usersApi = {
    getAll: async (role = null) => {
        const params = role ? `?role=${role}` : '';
        return apiRequest(`/users${params}`);
    },
};

// =============================================
// Uploads API
// =============================================
export const uploadsApi = {
    uploadRoomImage: async (file) => {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${API_BASE_URL}/uploads/room-image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Upload failed');
        }

        return data;
    },

    deleteRoomImage: async (filename) => {
        return apiRequest(`/uploads/room-image/${filename}`, {
            method: 'DELETE',
        });
    },

    getImageUrl: (imagePath) => {
        if (!imagePath) return null;
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:3001${imagePath}`;
    },
};

export default {
    auth: authApi,
    rooms: roomsApi,
    bookings: bookingsApi,
    users: usersApi,
    uploads: uploadsApi,
};
