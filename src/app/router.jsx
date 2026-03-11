import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import SignUpPage from "../features/auth/components/sign-up";
import SignInPage from "../features/auth/components/sign-in";
import ResetPasswordPage from "../features/auth/components/reset-password";
import NewPasswordPage from "../features/auth/components/new-password.jsx";
import SSOCallbackPage from "../features/auth/components/sso-callback";
// import AppLayout from "./layout/AppLayout";
import VerifyEmail from "../features/auth/components/verify-email";
import ProjectPage from "../features/project/file.jsx";
import { ProjectPageWrapper } from "../features/project/new-file.jsx";
import { useProperty } from "../context/Property";
import ProtectedRoute from "../features/auth/components/ProtectedRoutes.jsx";
// import HomeLayout from "../app/layout/homeLayout"
import HomeLayout from "./layout/homeLayout/HomeLayout.jsx";
import AppLayout from "./layout/projectLayOut/AppLayout.jsx";

import "../App.css";
import UserModules from "../features/home/UserModules.jsx";

export default function AppRouter() {
  const { onMainScene, setOnMainScene } = useProperty();

  return (
    // <div className="min-h-screen min-w-screen">
    <>
      <Router>
        {/* /////////new one  */}

        <Routes>
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <HomeLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <UserModules />
                </ProtectedRoute>
              }
            ></Route>
          </Route>
        </Routes>

        {/* ///-------------------- */}

        <Routes>
          {/* protected routes */}
          <Route path="/project" element={<AppLayout />}>
            {/* <Route path="/project/:moduleId" element={<AppLayout />}> */}

            {/* Add this line: It helps React Router resolve the parent path correctly */}
            <Route
              index
              element={
                <ProtectedRoute>
                  <ProjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path=":projectId"
              element={
                <ProtectedRoute>
                  <ProjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path=":projectId/phase/:phaseId"
              element={
                <ProtectedRoute>
                  <ProjectPageWrapper />
                </ProtectedRoute>
              }
            />
          </Route>
          {/* public routes */}
          <Route path="/auth/sign-in" element={<SignInPage />} />
          <Route path="/auth/sign-up" element={<SignUpPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/sso-callback" element={<SSOCallbackPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmail />} />
          <Route path="/auth/new-password" element={<NewPasswordPage />} />

          <Route path="/" element={<Navigate to="/auth/sign-in" replace />} />
        </Routes>
      </Router>
      {/* </div> */}
    </>
  );
}
