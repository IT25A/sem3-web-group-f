import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, redirect } from "react-router-dom";
import WelcomePage from "./WelcomePage.tsx";
import Dashboard from "./Dashboard.tsx";
import UserSetting from "./UserSettings.tsx";
import LoginPage from "./LoginPage.tsx";
import Registration from "./Register.tsx";
import PlaneGuestbook from "./GuestBookPage.tsx";

const requireAuthentication = async () => {
    try {
        const res = await fetch("/api/auth/session", {
            credentials: "include",
        });

        if (!res.ok) {
            return redirect("/Login");
        }

        return await res.json();
    } catch {
        return redirect("/Login");
    }
};

const router = createBrowserRouter([
    {
        path: '/',
        element: <WelcomePage />, // oder: loader: () => redirect('/Welcome')
    },
    {
        path: '/Welcome',
        element: <WelcomePage />,
    },
    {
        path: '/Login',
        element: <LoginPage />,
    },
    {
        path: '/Register',
        element: <Registration />,
    },
    // Geschützte Routen (nur mit gültiger Session erreichbar)
    {
        path: '/Dashboard',
        loader: requireAuthentication,
        element: <Dashboard />,
    },
    {
        path: '/UserSetting',
        loader: requireAuthentication,
        element: <UserSetting />,
    },
    {
        path: '/planes/:registration',
        loader: requireAuthentication,
        element: <PlaneGuestbook />,
    },
]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>,
);