import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import WelcomePage from "./WelcomePage.tsx";
import Dashboard from "./Dahsboard.tsx";
import UserSetting from "./UserSettings.tsx";
import LoginPage from "./LoginPage.tsx";
import Registration from "./Register.tsx";
import PlaneGuestbook from "./GuestBookPage.tsx";

const router = createBrowserRouter([
    {
        path: '/'
    },
    {
        path: '/Welcome',
        element: <WelcomePage />
    },
    {
        path: '/Dashboard',
        element: <Dashboard />
    },
    {
        path: '/UserSetting',
        element: <UserSetting />
    },
    {
        path: '/Login',
        element: <LoginPage />
    },
    {
        path: "/Register",
        element: <Registration />
    },
    {
        path: "/planes/:registration",
        element: <PlaneGuestbook />
    }

])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <RouterProvider router={router} />
  </StrictMode>,
)
