import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import WelcomePage from "./WelcomePage.tsx";
import Dashboard from "./Dahsboard.tsx";
import SocialMenu from "./SocialMenu.tsx";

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
        path: '/SocialMenu',
        element: <SocialMenu />
    },

])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
      <RouterProvider router={router} />
  </StrictMode>,
)
