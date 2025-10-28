import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";
import AgeGroupPage from "./pages/AgeGroupPage";
import YoungUserPage from "./pages/YoungUserPage";
import AdultChatPage from "./pages/AdultChatPage";
import HomeworkChatPage from "./pages/HomeworkChatPage";
import QuizPage from "./pages/QuizPage";
import NotFound from "./pages/NotFound";
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './components/Dashboard'

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Routes>
        {/* Auth routes */}
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        
        {/* Protected routes */}
        <Route path="/" element={<Navigate to="/age-group" replace />} />
        <Route path="/age-group" element={
          <ProtectedRoute>
            <AgeGroupPage />
          </ProtectedRoute>
        } />
        <Route path="/young-user" element={
          <ProtectedRoute>
            <YoungUserPage />
          </ProtectedRoute>
        } />
        <Route path="/adult-chat" element={
          <ProtectedRoute>
            <AdultChatPage />
          </ProtectedRoute>
        } />
        <Route path="/homework-chat" element={
          <ProtectedRoute>
            <HomeworkChatPage />
          </ProtectedRoute>
        } />
        <Route path="/quiz" element={
          <ProtectedRoute>
            <QuizPage />
          </ProtectedRoute>
        } />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
