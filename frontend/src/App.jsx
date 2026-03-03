import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateStory from "./pages/CreateStory";
import StoryDetail from "./pages/StoryDetail";
import CreateBranch from "./pages/CreateBranch";
import Profile from "./pages/Profile";
import UserProfile from "./pages/UserProfile";
import Settings from "./pages/Settings";
import CommunityChat from "./pages/CommunityChat";
import PrivateRoute from "./components/PrivateRoute";

// Component to handle root route
const RootRoute = () => {
  return <Landing />;
};

// Toast wrapper to pick up theme
const ThemedToast = () => {
  const { isDark } = useTheme();
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={isDark ? "dark" : "light"}
    />
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app">
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<RootRoute />} />
                <Route path="/stories" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <Dashboard />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/create-story"
                  element={
                    <PrivateRoute>
                      <CreateStory />
                    </PrivateRoute>
                  }
                />
                <Route path="/story/:id" element={<StoryDetail />} />
                <Route path="/profile/:id" element={<UserProfile />} />
                <Route path="/chat" element={<CommunityChat />} />
                <Route
                  path="/story/:id/edit"
                  element={
                    <PrivateRoute>
                      <CreateStory />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/branch/:parentId"
                  element={
                    <PrivateRoute>
                      <CreateBranch />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <PrivateRoute>
                      <Settings />
                    </PrivateRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
            <Footer />
            <ThemedToast />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
