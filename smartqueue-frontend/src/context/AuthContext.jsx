// C:\Smart Queue Management System\smartqueue-frontend\src\context\AuthContext.jsx

import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { createContext, useCallback, useEffect, useState } from 'react';
import { firebaseAuth } from '../main.jsx';
import supabase from '../supabaseClient'; // Import Supabase client

// Create the AuthContext
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [authError, setAuthError] = useState(null);

    // Queue states
    const [allQueues, setAllQueues] = useState([]);
    const [queueLoading, setQueueLoading] = useState(true);
    const [queueError, setQueueError] = useState(null);

    // User Profile states
    const [userProfiles, setUserProfiles] = useState([]);
    const [userProfileLoading, setUserProfileLoading] = useState(true);
    const [userProfileError, setUserProfileError] = useState(null);

    // Services states
    const [services, setServices] = useState([]);
    const [servicesLoading, setServicesLoading] = useState(true);
    const [servicesError, setServicesError] = useState(null);

    // Notification states
    const [notifications, setNotifications] = useState([]);

    // Function to add a notification
    const addNotification = useCallback((message, type = 'info') => {
        const newNotification = {
            id: Date.now() + Math.random(),
            message,
            type,
        };
        setNotifications(prev => [...prev, newNotification]);
        setTimeout(() => {
            removeNotification(newNotification.id);
        }, 5000);
    }, []);

    // Function to remove a notification
    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    // ----------- FETCH FUNCTIONS -------------
    const fetchAllQueues = useCallback(async () => {
        try {
            setQueueLoading(true);
            const response = await fetch(`http://localhost:3000/api/queues?_t=${Date.now()}`);
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            setAllQueues(data);
        } catch (err) {
            setQueueError("Failed to fetch all queues.");
        } finally {
            setQueueLoading(false);
        }
    }, []);

    const fetchAllUserProfiles = useCallback(async () => {
        try {
            setUserProfileLoading(true);
            const response = await fetch(`http://localhost:3000/api/user-profiles?_t=${Date.now()}`);
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            setUserProfiles(data);
        } catch (err) {
            setUserProfileError("Failed to fetch user profiles.");
        } finally {
            setUserProfileLoading(false);
        }
    }, []);

    const fetchAllServices = useCallback(async () => {
        try {
            setServicesLoading(true);
            const response = await fetch(`http://localhost:3000/api/services?_t=${Date.now()}`);
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            const data = await response.json();
            setServices(data);
        } catch (err) {
            setServicesError("Failed to fetch services.");
        } finally {
            setServicesLoading(false);
        }
    }, []);

    // ----------- AUTH LISTENER -------------
    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(firebaseAuth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                setAuthError(null);

                try {
                    const response = await fetch(`http://localhost:3000/api/user-role?email=${currentUser.email}`);
                    const data = await response.json();
                    setRole(data.role);
                } catch {
                    setRole('unknown');
                    setAuthError("Failed to fetch user role.");
                }

                // Initial fetch
                fetchAllQueues();
                fetchAllUserProfiles();
                fetchAllServices();
            } else {
                setUser(null);
                setRole(null);
                setAllQueues([]);
                setUserProfiles([]);
                setServices([]);
                setNotifications([]);
            }
            setIsAuthReady(true);
        });

        return () => unsubscribeAuth();
    }, [fetchAllQueues, fetchAllUserProfiles, fetchAllServices]);

    // ----------- UNIFIED EFFECTS -------------

    // Queues
    useEffect(() => {
        let subscription = null;
        let pollInterval = null;

        if (user) {
            subscription = supabase
                .channel('public:queues_all_dashboards')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'queues' }, () => {
                    fetchAllQueues();
                })
                .subscribe();

            pollInterval = setInterval(() => {
                fetchAllQueues();
            }, 10000); // every 10s
        }

        return () => {
            if (subscription) supabase.removeChannel(subscription);
            if (pollInterval) clearInterval(pollInterval);
        };
    }, [user, fetchAllQueues]);

    // User Profiles
    useEffect(() => {
        let subscription = null;
        let pollInterval = null;

        if (user) {
            subscription = supabase
                .channel('public:user_profiles_all_users')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'user_profiles' }, (payload) => {
                    if (user && payload.eventType === 'UPDATE' && payload.new?.id === user.uid) {
                        setRole(payload.new.role);
                    }
                    fetchAllUserProfiles();
                })
                .subscribe();

            pollInterval = setInterval(() => {
                fetchAllUserProfiles();
            }, 15000); // every 15s
        }

        return () => {
            if (subscription) supabase.removeChannel(subscription);
            if (pollInterval) clearInterval(pollInterval);
        };
    }, [user, fetchAllUserProfiles]);

    // Services
    useEffect(() => {
        let subscription = null;
        let pollInterval = null;

        if (user) {
            subscription = supabase
                .channel('public:services_all_dashboards')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'services' }, () => {
                    fetchAllServices();
                })
                .subscribe();

            pollInterval = setInterval(() => {
                fetchAllServices();
            }, 20000); // every 20s
        }

        return () => {
            if (subscription) supabase.removeChannel(subscription);
            if (pollInterval) clearInterval(pollInterval);
        };
    }, [user, fetchAllServices]);

    // ----------- LOGIN/LOGOUT -------------

    const login = async (email, password) => {
        setAuthError(null);
        try {
            const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
            return userCredential.user;
        } catch (error) {
            let errorMessage = "Login failed.";
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                errorMessage = "Invalid email or password.";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Too many login attempts.";
            }
            setAuthError(errorMessage);
            throw error;
        }
    };

    const logout = async () => {
        setAuthError(null);
        try {
            await signOut(firebaseAuth);
        } catch {
            setAuthError("Failed to logout.");
            throw new Error("Logout failed");
        }
    };

    // ----------- CONTEXT VALUE -------------
    const contextValue = {
        user,
        role,
        isAuthReady,
        authError,
        login,
        logout,
        allQueues,
        queueLoading,
        queueError,
        userProfiles,
        userProfileLoading,
        userProfileError,
        services,
        servicesLoading,
        servicesError,
        notifications,
        addNotification,
        removeNotification,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};
