import React, { useRef } from "react";
import { motion } from "framer-motion";
import { Phone, User, Mail, Utensils, Users, IndianRupee, QrCode } from "lucide-react";

interface TicketState {
  qrImage: string;
  name: string;
  mobile: string;
  email: string;
  vegCount: number;
  nonVegCount: number;
  totalPersons: number;
  adults: number;
  kids: number;
  child: number;
  totalAmount: number;
  packages: {
    id: string;
    name: string;
    qty: number;
    price: number;
  }[];
}

export function Ticket() {
  const ticket = history.state as TicketState | null;
  const ticketRef = useRef<HTMLDivElement>(null);

  if (!ticket) {
    return <p className="text-center mt-10 text-white">Ticket data not available</p>;
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-black via-red-900 to-black px-4">
      <motion.div
        ref={ticketRef}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-[390px] rounded-3xl overflow-hidden shadow-[0_30px_80px_rgba(255,215,0,0.25)] bg-white"
      >
        <div className="bg-gradient-to-r from-red-700 to-red-900 p-4">
          <img
            src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page85527_IMG.png"
            alt="Vidhvaa Carnival"
            className="w-full rounded-xl"
          />
        </div>

        <div className="px-6 py-5 text-black">
          <div className="space-y-2 text-sm">
            <InfoRow icon={<User size={14} />} label="Booked By" value={ticket.name} />
            <InfoRow icon={<Phone size={14} />} label="Mobile" value={ticket.mobile} />
            <InfoRow icon={<Mail size={14} />} label="Email" value={ticket.email} />
          </div>

          <Divider />

          <SectionTitle icon={<Utensils size={14} />} title="Food Selection" />
          <div className="ml-6 mt-2 text-sm space-y-1">
            <div>🟢 Veg Meals: <b>{ticket.vegCount}</b></div>
            <div>🔴 Non-Veg Meals: <b>{ticket.nonVegCount}</b></div>
          </div>

          <Divider />

          <SectionTitle icon={<Users size={14} />} title="Entry Count" />
          <p className="ml-6 mt-2 text-sm">
            <b>{ticket.totalPersons}</b> Persons
            <span className="block text-xs text-gray-600 mt-1">
              Adults: <b>{ticket.adults} </b>• Kids: <b>{ticket.kids}</b> • Children:<b> {ticket.child}</b>(below 5years)
            </span>
          </p>

          <Divider />

          <p className="text-center font-semibold text-sm tracking-widest mt-4">
            PAYMENT SUMMARY
          </p>

          <div className="mt-3 space-y-1 text-sm">
            {ticket.packages.map(pkg => (
              <div key={pkg.id} className="flex justify-between">
                <span>{pkg.name} × {pkg.qty}</span>
                <span>₹{pkg.price * pkg.qty}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 bg-gray-100 rounded-xl px-4 py-3 flex justify-between items-center">
            <span className="flex items-center gap-1 font-medium">
              <IndianRupee size={16} /> Total Paid
            </span>
            <span className="text-xl font-bold text-green-700">
              ₹{ticket.totalAmount}
            </span>
          </div>
        </div>

        <div className="border-t border-dashed px-6 py-6 text-center bg-gray-50">
          <p className="text-xs font-semibold mb-2 flex justify-center gap-1 items-center">
            <QrCode size={14} /> Scan at Entry
          </p>
          <img
            src={ticket.qrImage}
            className="w-32 h-32 mx-auto rounded-lg shadow-lg"
            alt="QR Code"
          />
        </div>

        <div className="bg-gradient-to-r from-red-800 to-red-900 text-white text-xs text-center p-4">
          📞 Support: 8925830061 / 8925830062 / 8925830063
        </div>
      </motion.div>
    </div>
  );
}


function Divider() {
  return <div className="border-t border-dashed my-4" />;
}

function InfoRow({ icon, label, value }: any) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className="font-medium">{label}:</span>
      <span>{value}</span>
    </div>
  );
}

function SectionTitle({ icon, title }: any) {
  return (
    <div className="flex items-center gap-2 font-semibold text-sm">
      {icon} {title}
    </div>
  );
}
