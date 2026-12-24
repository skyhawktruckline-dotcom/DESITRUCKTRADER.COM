import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from "./pages/Login"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import NotFound from "./pages/NotFound"
import PostListing from "./pages/PostListing"
import Dashboard from "./pages/Dashboard"
import PrivacyPolicy from "./pages/PrivacyPolicy"
import TermsOfUse from "./pages/TermsOfUse"
import AccountDeletion from "./pages/AccountDeletion"
import DataDeletion from "./pages/DataDeletion"
import PartsDirectory from "./pages/PartsDirectory"
import BusinessStorefront from "./pages/BusinessStorefront"
import Advertise from "./pages/Advertise"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/post" element={<PostListing />} />
      <Route path="/post/:listingId" element={<PostListing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfUse />} />
      <Route path="/delete-account" element={<AccountDeletion />} />
      <Route path="/account-deletion" element={<AccountDeletion />} />
      <Route path="/delete-data" element={<DataDeletion />} />
      <Route path="/data-deletion" element={<DataDeletion />} />
      <Route path="/parts" element={<PartsDirectory />} />
      <Route path="/business/:slug" element={<BusinessStorefront />} />
      <Route path="/advertise" element={<Advertise />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
