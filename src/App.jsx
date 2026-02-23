import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'toastr/build/toastr.min.css';

// Pages
import Login from "./pages/Authentication/Login";
import Home from "./pages/Home";
import Equipment from "./pages/ManageEquipment";
import AddEquipment from "./pages/AddEquipment";
import AddPlan from "./pages/AddPlans";
import ManagePlan from "./pages/ManagePlans";
import ManageMembers from "./pages/ManageMembers";
import AddMembers from "./pages/AddMembers";
import ManageProfile from "./pages/ManageProfile";
import ManageStaff from "./pages/ManageStaff";
import AddStaff from "./pages/AddStaff";
import StaffProfile from "./pages/StaffProfile";
import MemberAttendance from "./pages/MemberAttendance";
import StaffAttendance from "./pages/StaffAttendance";
import PaymentPage from "./pages/PaymentPage";
import ManageExpense from "./pages/ManageExpense";
import AddExpense from "./pages/AddExpense";
import Settings from "./pages/Settings";
import Reports from "./pages/Reports";
import ManagePayments from "./pages/ManagePayment";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/add-equipment" element={<AddEquipment />} />
        <Route path="/Addplans" element={<AddPlan />} />
        <Route path="/manage-plan" element={<ManagePlan />} />
        <Route path="/ManageMembers" element={<ManageMembers />} />
        <Route path="/Add-Members" element={<AddMembers />} />
        <Route path="/ManageProfile" element={<ManageProfile />} />
        <Route path="/ManageStaff" element={<ManageStaff />} />
        <Route path="/Add-Staff" element={<AddStaff />} />
        <Route path="/StaffProfile" element={<StaffProfile />} />
        <Route path="/MemberAttendance" element={<MemberAttendance />} />
        <Route path="/StaffAttendance" element={<StaffAttendance />} />
        <Route path="/PaymentPage" element={<PaymentPage />} />
        <Route path="/ManageExpense" element={<ManageExpense />} />
        <Route path="/Add-Expense" element={<AddExpense />} />
        <Route path="/Settings" element={<Settings />} />
        <Route path="/Reports" element={<Reports />} />
        <Route path="/ManagePayments" element={<ManagePayments />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;