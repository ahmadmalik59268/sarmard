import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AirportTransferPage } from './pages/AirportTransferPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { FaqPage } from './pages/FaqPage';
import { FleetPage } from './pages/FleetPage';
import { HomePage } from './pages/HomePage';
import { IntercityPage } from './pages/IntercityPage';
import { ServicesPage } from './pages/ServicesPage';
import { VehicleDetailsPage } from './pages/VehicleDetailsPage';
import { ZiyaratPage } from './pages/ZiyaratPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/airport-transfer" element={<AirportTransferPage />} />
            <Route path="/intercity" element={<IntercityPage />} />
            <Route path="/ziyarat" element={<ZiyaratPage />} />
            <Route path="/fleet" element={<FleetPage />} />
            <Route path="/fleet/:slug" element={<VehicleDetailsPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
