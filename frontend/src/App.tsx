import { BrowserRouter, Route, Routes } from 'react-router'
import { RequireRole } from './auth/RequireRole'
import { Layout } from './components/Layout'
import { FavoritesLayout } from './components/FavoritesLayout'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { AdminModerationPage } from './pages/AdminModerationPage'
import { CalendarPage } from './pages/CalendarPage'
import { CatalogPage } from './pages/CatalogPage'
import { EventCreatePage } from './pages/EventCreatePage'
import { EventDetailPage } from './pages/EventDetailPage'
import { LoginPage } from './pages/LoginPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { BookingsPage } from './pages/BookingsPage'
import { OrganizerEventsPage } from './pages/OrganizerEventsPage'
import { OrganizerStatsPage } from './pages/OrganizerStatsPage'
import { EditEventPage } from './pages/EditEventPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route element={<FavoritesLayout />}>
            <Route index element={<CatalogPage />} />
            <Route path="me/favorites" element={<FavoritesPage />} />
            <Route path="events/:id" element={<EventDetailPage />} />
          </Route>
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route
            path="admin/users"
            element={
              <RequireRole role="admin">
                <AdminUsersPage />
              </RequireRole>
            }
          />
          <Route
            path="admin/moderation"
            element={
              <RequireRole role="admin">
                <AdminModerationPage />
              </RequireRole>
            }
          />
          <Route path="me/bookings" element={<BookingsPage />} />
          <Route path="me/events" element={<OrganizerEventsPage />} />
          <Route path="me/stats" element={<OrganizerStatsPage />} />
          <Route path="events/:id/edit" element={<EditEventPage />} />
          <Route
            path="events/new"
            element={
              <RequireRole role="organizer">
                <EventCreatePage />
              </RequireRole>
            }
          />
          <Route path="*" element={<PlaceholderPage title="Page introuvable" ticket="—" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}