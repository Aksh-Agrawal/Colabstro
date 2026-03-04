import {
  createContext,
  useState,
  useContext,
  useCallback,
  useEffect,
} from "react";
import api from "../utils/api";
import { useAuth } from "./AuthContext";

const BadgeContext = createContext();

export const useBadges = () => {
  const context = useContext(BadgeContext);
  if (!context) {
    throw new Error("useBadges must be used within BadgeProvider");
  }
  return context;
};

export const BadgeProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [myBadges, setMyBadges] = useState([]);
  const [pendingPopupBadges, setPendingPopupBadges] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Fetch user's badges
  const fetchMyBadges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await api.get("/badges/my");
      setMyBadges(response.data.badges || []);
      setLoaded(true);
    } catch (err) {
      console.error("Failed to fetch badges:", err);
    }
  }, [isAuthenticated]);

  // Check for unseen badges and show popup
  const checkUnseenBadges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await api.get("/badges/unseen");
      const unseen = response.data.badges || [];
      if (unseen.length > 0) {
        setPendingPopupBadges(unseen);
        setShowPopup(true);
      }
    } catch (err) {
      console.error("Failed to check unseen badges:", err);
    }
  }, [isAuthenticated]);

  // Mark badges as seen and close popup
  const handlePopupComplete = useCallback(async () => {
    setShowPopup(false);
    if (pendingPopupBadges.length > 0) {
      const badgeIds = pendingPopupBadges.map((b) => b.badgeId);
      try {
        await api.post("/badges/seen", { badgeIds });
      } catch (err) {
        console.error("Failed to mark badges as seen:", err);
      }
      setPendingPopupBadges([]);
      // Refresh badges list
      fetchMyBadges();
    }
  }, [pendingPopupBadges, fetchMyBadges]);

  // Show badges from a new action (e.g., story creation returns newBadges)
  const showNewBadges = useCallback((newBadges) => {
    if (newBadges && newBadges.length > 0) {
      setPendingPopupBadges(newBadges);
      setShowPopup(true);
    }
  }, []);

  // Trigger a server-side badge check (e.g., after actions)
  const triggerBadgeCheck = useCallback(async () => {
    if (!isAuthenticated) return [];
    try {
      const response = await api.post("/badges/check");
      const newBadges = response.data.newBadges || [];
      if (newBadges.length > 0) {
        showNewBadges(newBadges);
        fetchMyBadges();
      }
      return newBadges;
    } catch (err) {
      console.error("Failed to check badges:", err);
      return [];
    }
  }, [isAuthenticated, showNewBadges, fetchMyBadges]);

  // On auth change, load badges + check unseen
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchMyBadges();
      // Small delay so login toast appears first
      const timer = setTimeout(() => {
        checkUnseenBadges();
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setMyBadges([]);
      setLoaded(false);
      setPendingPopupBadges([]);
      setShowPopup(false);
    }
  }, [isAuthenticated, user?.id]);

  const value = {
    myBadges,
    loaded,
    showPopup,
    pendingPopupBadges,
    fetchMyBadges,
    checkUnseenBadges,
    handlePopupComplete,
    showNewBadges,
    triggerBadgeCheck,
  };

  return (
    <BadgeContext.Provider value={value}>{children}</BadgeContext.Provider>
  );
};
