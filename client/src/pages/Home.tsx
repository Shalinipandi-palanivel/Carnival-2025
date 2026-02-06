import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  insertRegistrationSchema,
  type InsertRegistration,
} from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, MapPin, Clock, CheckCircle2, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { navigate } from "wouter/use-browser-location";
const heroImages = [
  "https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page26557_IMG.png",
  "https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page22033_IMG.png",
  "https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page97609_IMG.png",
];
import { Link } from "wouter";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";

export default function Home() {
  const { toast } = useToast();
  const [currentImage, setCurrentImage] = useState(0);
  const [clickCount, setClickCount] = useState<number | null>(null);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiMessage, setApiMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [enquiry, setEnquiry] = useState({
    userName: "",
    userEmail: "",
    userMobile: "",
  });

  const [errors, setErrors] = useState({
    userName: "",
    userEmail: "",
    userMobile: "",
  });

  useEffect(() => {
    const trackUser = async () => {
      try {
        // Get user's public IP
        const ipRes = await fetch("https://api.ipify.org?format=json");
        const ipData = await ipRes.json();
        const ip = ipData.ip;

        // Send ONLY IP to API
        const res = await fetch(
          "https://node.vidhvaa.co.in/api/carnival/website-click",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization:
                "Bearer cFRkdU1CYUhrRWZmUnZ5KmRDbGRoTFpVMklrNzVW6578a920b0ac2",
            },
            body: JSON.stringify({
              ipaddress: ip,
            }),
          },
        );

        const result = await res.json();

        if (result.Status) {
          setClickCount(result.Data);
        } else {
          console.error("API error:", result.Message);
        }
      } catch (err) {
        console.error("Tracking error:", err);
      }
    };

    trackUser();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 4000); // change every 4 seconds
    return () => clearInterval(interval);
  }, []);

  const slideVariants = {
    enter: { opacity: 0, x: "100%" },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: "-100%" },
  };

  const form = useForm<InsertRegistration>({
    resolver: zodResolver(insertRegistrationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      ticketType: "Adult (₹799)",
      count: 1,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertRegistration) => {
      const res = await apiRequest("POST", "/api/registrations", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration Successful!",
        description: "We've received your booking. See you at the carnival!",
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submitEnquiry = async (e) => {
    e.preventDefault();
    setApiMessage("");
    setSuccess(false);
    setErrors({ userName: "", userEmail: "", userMobile: "" });

    let hasError = false;
    const newErrors = { userName: "", userEmail: "", userMobile: "" };

    if (!enquiry.userName.trim()) {
      newErrors.userName = "Please enter your name";
      hasError = true;
    } else if (enquiry.userName.length > 50) {
      newErrors.userName = "Name cannot exceed 300 characters";
      hasError = true;
    }

    if (!enquiry.userEmail.trim()) {
      newErrors.userEmail = "Please enter your email address";
      hasError = true;
    } else if (!/^[^\s@]+@[a-zA-Z.-]+\.[a-zA-Z]{2,}$/.test(enquiry.userEmail)) {
      newErrors.userEmail = "Invalid email format";
      hasError = true;
    }

    if (!enquiry.userMobile.trim()) {
      newErrors.userMobile = "Please enter your mobile number";
      hasError = true;
    } else if (enquiry.userMobile.length !== 10) {
      newErrors.userMobile = "Mobile number must be 10 digits";
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        "https://node.vidhvaa.co.in/api/common-enquire",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "Bearer cFRkdU1CYUhrRWZmUnZ5KmRDbGRoTFpVMklrNzVW6578a920b0ac2",
          },
          body: JSON.stringify({
            Name: "Vidhvaa_Carnival_2026",
            userName: enquiry.userName,
            userEmail: enquiry.userEmail,
            userMobile: enquiry.userMobile,
          }),
        },
      );

      const data = await response.json();
      console.log("API RESPONSE:", data);

      if (data?.Status === true) {
        setSuccess(true);
        setApiMessage(data.Message);

        setEnquiry({
          userName: "",
          userEmail: "",
          userMobile: "",
        });

        setTimeout(() => {
          setShowEnquiry(false);
          setSuccess(false);
          setApiMessage("");
        }, 2500);
      } else {
        if (data?.Message) {
          setErrors({
            userName: "",
            userEmail: "",
            userMobile: data.Message,
          });
        } else {
          setApiMessage(
            data?.Message || "Something went wrong. Please try again.",
          );
        }
      }
    } catch (error) {
      console.error("Enquiry Error:", error);
      setApiMessage("Server error. Please try later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseEnquiry = () => {
    setShowEnquiry(false);

    setErrors({
      userName: "",
      userEmail: "",
      userMobile: "",
    });

    setEnquiry({
      userName: "",
      userEmail: "",
      userMobile: "",
    });

    setApiMessage("");
    setSuccess(false);
  };

  const onSubmit = (data: InsertRegistration) => {
    mutation.mutate(data);
  };

  const vegMenu = [
    "Veg biryani",
    "Thalsha",
    "Uthappam",
    "Gobi 65",
    "Parrota",
    "Idiyappam",
    "Thenga paal",
    "Veg kuruma",
    "Bun halwa",
  ];
  const nonVegMenu = [
    "Mutton biryani",
    "Thalsha",
    "Uthappam",
    "Chicken 65",
    "Parrota",
    "Idiyappam",
    "Thenga paal",
    "Chicken gravy",
    "Bun halwa",
  ];

  const terms = [
    "Show this ticket (QR code) at the entry.",
    "The ticket is non-transferable.",
    "Alcohol, smoking, and drugs are strictly prohibited.",
    "Outside food & beverages are not allowed.",
    "Pets are not allowed.",
    "Children must be accompanied by adults.",
    "Follow instructions from event staff & security.",
    "Illegal activities are strictly prohibited.",
    "Violators will be removed from the event without refund.",
    "No re-entry once you exit the venue.",
    "Food will be provided only for pre-booking tickets.",
    "On-spot registration doesn’t include food.",
  ];

  return (
    <div className="min-h-screen bg-midnight text-white font-body selection:bg-neon-gold/30 overflow-x-hidden">
      <section className="relative min-h-screen bg-midnight overflow-hidden flex items-center">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentImage}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.5 },
              }}
              className="absolute inset-0 w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url(${heroImages[currentImage]})`,
                display: "block",
              }}
            />
          </AnimatePresence>
        </div>

        <div className="absolute inset-0 z-10 bg-gradient-to-b from-midnight/70 via-midnight/40 to-midnight" />

        <div className="absolute inset-0 z-10 bg-gradient-to-r from-neon-purple/30 via-transparent to-neon-red/30" />

        <div className="relative z-20 container mx-auto px-4 pt-28">
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-12 items-center">
            {/* ================= LEFT CONTENT ================= */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className=" "
            >
              <img
                src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page85527_IMG.png"
                alt="Vidhvaa Carnival 2026"
                className="w-[90%] sm:w-[70%] lg:w-[85%] mx-auto lg:mx-0 mb-8 drop-shadow-[0_0_40px_rgba(255,215,0,0.6)]"
              />

              {/* INFO CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
                <div className="bg-black/45 backdrop-blur-lg border border-white/15 p-6 rounded-xl text-center sm:text-center">
                  <Calendar className="w-6 h-6 text-yellow-400 mb-2 mx-auto sm:mx-auto" />
                  <p className="text-white font-extrabold text-xl">
                    {/* 31<sup>st</sup> Febuary 2026 */}
                    07<sup>th</sup> February 2026
                  </p>
                  <p className="text-white/60 text-sm">Saturday Night</p>
                </div>

                <div className="bg-black/45 backdrop-blur-lg border border-primary/40 p-5 rounded-xl text-center sm:text-center">
                  <Clock className="w-6 h-6 text-primary mb-2 mx-auto sm:mx-auto" />
                  <p className="text-white font-extrabold text-xl">
                    6:00 PM – 10:30 PM
                  </p>
                  <p className="text-white/60 text-sm">Urumi Band Concert</p>
                </div>

                <div className="bg-black/45 backdrop-blur-lg border border-white/15 p-5 rounded-xl text-center sm:text-center">
                  <MapPin className="w-6 h-6 text-red-400 mb-2 mx-auto sm:mx-auto" />
                  <p className="text-white font-extrabold text-xl">
                    Ulaga Tamil Sangam
                  </p>
                  <p className="text-white/60 text-sm">Madurai</p>
                </div>
              </div>

              {/* BUTTONS */}
              <div
                className="
  flex flex-col sm:flex-row
  gap-4 sm:gap-6
  justify-center lg:justify-start
  items-center
  mt-8
"
              >
                <Link href="/register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="
        w-full sm:w-auto
        bg-neon-gold text-midnight
        px-6 py-4
        sm:px-10 sm:py-5
        md:px-14 md:py-7
        text-base sm:text-lg md:text-2xl
        font-black
        rounded-full
        shadow-[0_0_30px_rgba(255,215,0,0.5)]
        hover:scale-105 transition
      "
                  >
                    BOOK NOW
                  </Button>
                </Link>

                <Link href="#" className="w-full sm:w-auto">
                  <Button
                    // onClick={() =>
                    //   document
                    //     .getElementById("eventhightlights")
                    //     ?.scrollIntoView({ behavior: "smooth" })
                    // }
                    onClick={() => setShowEnquiry(true)}
                    size="lg"
                    className="
        w-full sm:w-auto
        bg-transparent text-white
        px-6 py-4
        sm:px-10 sm:py-5
        md:px-14 md:py-7
        text-base sm:text-lg md:text-2xl
        font-semibold
        rounded-full
        border border-white/30
        shadow-[0_0_25px_rgba(255,255,255,0.25)]
        hover:bg-white/10 hover:scale-105 transition
      "
                  >
                    ENQUIRE NOW
                  </Button>
                </Link>
              </div>
            </motion.div>

            {showEnquiry && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                <div className="w-full max-w-md bg-[#0b0f14] rounded-2xl p-6 shadow-2xl border border-white/10 relative">
                  {/* Close */}
                  <button
                    onClick={handleCloseEnquiry}
                    className="absolute top-4 right-4 text-white/70 hover:text-white text-xl"
                  >
                    ✕
                  </button>

                  <h2 className="text-2xl font-bold text-white text-center mb-3">
                    Enquiry Now
                  </h2>
                  {!success && (
                    <p className="text-white/70 mb-6">
                      Drop your details & we’ll reach you soon
                    </p>
                  )}

                  {success ? (
                    <div className="text-green-400 text-center py-10">
                      {apiMessage}
                    </div>
                  ) : (
                    <form onSubmit={submitEnquiry} className="space-y-4">
                      {/* NAME */}
                      <input
                        type="text"
                        placeholder="Your Name"
                        maxLength={50}
                        value={enquiry.userName}
                        onChange={(e) => {
                          const value = e.target.value.replace(
                            /[^a-zA-Z\s]/g,
                            "",
                          );
                          setEnquiry({ ...enquiry, userName: value });
                        }}
                        className="w-full h-12 rounded-xl bg-white/5 border border-white/10 px-4 text-white"
                      />
                      {errors.userName && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.userName}
                        </p>
                      )}

                      {/* EMAIL */}
                      <input
                        type="email"
                        placeholder="Email Address"
                        maxLength={500}
                        value={enquiry.userEmail}
                        onChange={(e) => {
                          let value = e.target.value;
                          if (value.includes("@")) {
                            const [local, domain] = value.split("@");
                            value = `${local}@${domain.replace(/[0-9]/g, "")}`;
                          }
                          setEnquiry({ ...enquiry, userEmail: value });
                        }}
                        className="w-full h-12 rounded-xl bg-white/5 border border-white/10 px-4 text-white"
                      />
                      {errors.userEmail && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.userEmail}
                        </p>
                      )}

                      {/* MOBILE */}
                      <input
                        type="tel"
                        placeholder="Mobile Number"
                        value={enquiry.userMobile}
                        onChange={(e) => {
                          const value = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10);
                          setEnquiry({ ...enquiry, userMobile: value });
                        }}
                        className="w-full h-12 rounded-xl bg-white/5 border border-white/10 px-4 text-white"
                      />
                      {errors.userMobile && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.userMobile}
                        </p>
                      )}

                      {/* SUBMIT BUTTON */}
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full text-2xl h-12 bg-gradient-to-r from-yellow-500 to-emerald-600 text-white font-semibold rounded-xl"
                      >
                        {loading ? "Submitting..." : "Submit Enquiry"}
                      </Button>

                      {/* ERROR / SUCCESS MESSAGE */}
                      {success && apiMessage && (
                        <p className="text-center text-sm mt-4 text-yellow-400">
                          {apiMessage}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="
    relative overflow-hidden rounded-3xl shadow-2xl
    mx-auto
    h-[70vh]
    sm:h-[75vh]
    md:h-[80vh]
    lg:h-[85vh]
    xl:h-[80vh]
    aspect-[9/16]
  "
            >
              <div className="absolute bg-black/30 z-10" />

              <video
                // src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_video49554_IMG.mp4"
                // src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_video49554_IMG.mp4"
                // src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/Carnival%20202628839_IMG.mp4"
                src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/carnival44115_IMG.mp4"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="auto"
                className="
      absolute inset-0
      w-full h-full
      object-cover
    "
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(112,0,255,0.15),transparent_70%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex-1 text-center lg:text-left"
            >
              <h2 className="text-6xl md:text-8xl font-display font-black mb-8 leading-[0.9] tracking-tighter">
                THE MAIN <br />
                <span className="text-neon-gold italic">
                  STAGE ENERGY URUMI BAND
                </span>
              </h2>
              <p className="text-2xl text-white/60 mb-10 leading-relaxed max-w-xl font-medium">
                Feel the raw, untamed power of the Vidhvaa Band. A cinematic
                fusion of ancient drumbeats and high-octane celebration.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="flex-1 relative"
            >
              <div className="absolute -inset-16 bg-neon-purple/30 blur-[120px] rounded-full animate-pulse" />
              <div className="relative group">
                <div className="absolute inset-0 bg-neon-red/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <img
                  src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/carnival image31280_IMG.png"
                  alt="Vidhvaa Band"
                  className="relative rounded-[3rem] shadow-[0_0_80px_rgba(0,0,0,0.8)] border-2 border-white/20 transform rotate-3 hover:rotate-0 transition-all duration-700 hover:scale-105"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Food Menu Section */}
      <section
        id="menu"
        className="py-32 bg-midnight border-y border-white/5 relative overflow-hidden"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-7xl font-display font-black mb-4 tracking-tighter">
              CARNIVAL FEAST
            </h2>
            <p className="text-neon-red text-2xl font-black uppercase tracking-[0.3em]">
              Food Menu
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Veg Menu */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group"
            >
              <Card className="bg-white/5 border-2 border-green-500/20 rounded-[3rem] overflow-hidden backdrop-blur-xl group-hover:border-green-500/50 transition-all duration-500 shadow-2xl">
                <div className="h-64 relative overflow-hidden">
                  <img
                    src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page66114_IMG.jpg"
                    alt="Veg Menu"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight to-transparent" />
                  <div className="absolute bottom-6 left-8 flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                    <span className="text-3xl font-black text-white italic">
                      VEG SPECIAL
                    </span>
                  </div>
                </div>
                <CardContent className="p-10">
                  <div className="grid grid-cols-2 gap-4">
                    {vegMenu.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 group/item"
                      >
                        <CheckCircle2 className="w-5 h-5 text-green-500 opacity-50 group-hover/item:opacity-100 transition-opacity" />
                        <span className="text-lg font-medium text-white/80 group-hover/item:text-white transition-colors">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Non-Veg Menu */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group"
            >
              <Card className="bg-white/5 border-2 border-neon-red/20 rounded-[3rem] overflow-hidden backdrop-blur-xl group-hover:border-neon-red/50 transition-all duration-500 shadow-2xl">
                <div className="h-64 relative overflow-hidden">
                  <img
                    src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page91531_IMG.jpg"
                    alt="Non-Veg Menu"
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight to-transparent" />
                  <div className="absolute bottom-6 left-8 flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-neon-red shadow-[0_0_10px_rgba(255,0,85,0.8)]" />
                    <span className="text-3xl font-black text-white italic">
                      NON-VEG DELIGHT
                    </span>
                  </div>
                </div>
                <CardContent className="p-10">
                  <div className="grid grid-cols-2 gap-4">
                    {nonVegMenu.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 group/item"
                      >
                        <CheckCircle2 className="w-5 h-5 text-neon-red opacity-50 group-hover/item:opacity-100 transition-opacity" />
                        <span className="text-lg font-medium text-white/80 group-hover/item:text-white transition-colors">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>
      <section
        className="py-24 bg-midnight relative overflow-hidden"
        id="eventhightlights"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-7xl font-display font-black mb-4">
              PAST EVENTS
            </h2>
            <p className="text-white/50 text-xl">VIDHVAA GRAND CARNIVAL-2025</p>
          </div>
          <div className="max-w-5xl mx-auto rounded-[2.5rem] overflow-hidden border-4 border-white/10 shadow-[0_0_100px_rgba(112,0,255,0.2)] group relative">
            <video
              src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page22338_IMG.mp4"
              autoPlay
              muted
              loop
              playsInline
              controls
              className="w-full aspect-video object-cover brightness-75 group-hover:brightness-100 transition-all duration-700"
            />
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="pt-16 md:pt-20 pb-10 bg-background relative overflow-hidden"
      >
        <div className="container mx-auto px-4 relative z-10">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-7xl font-display font-black mb-4">
              SELECT TICKETS
            </h2>
            <p className="text-white/50 text-xl">Pre-Bookings Only Available</p>
          </div>

          {/* CARDS GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* BASIC */}
            <Card className="bg-card/80 backdrop-blur-md border-white/10 flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base sm:text-lg md:text-xl font-bold">
                  Entry + Food
                </CardTitle>
              </CardHeader>

              <CardContent className="px-4 md:px-6">
                <div className="flex items-end gap-2 mb-4 leading-none">
                  <span className="text-3xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-primary">
                    ₹799
                  </span>
                  <span className="text-[11px] sm:text-xs md:text-xs text-muted-foreground font-normal whitespace-nowrap">
                    /person
                  </span>
                </div>

                <p className="text-xs text-yellow-400 font-semibold mb-4 border-l-2 border-yellow-400 pl-2">
                  🎆 Valid ONLY on 07<sup>th</sup> Feb 2026
                </p>

                <ul className="space-y-2 text-xs sm:text-sm md:text-base">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" /> Carnival Entry
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" /> Concert Seating
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" /> Full Food Combo
                  </li>
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full bg-white/10 hover:bg-white/20 text-white py-2 text-sm"
                  onClick={() => navigate("/register")}
                >
                  Select Basic
                </Button>
              </CardFooter>
            </Card>

            {/* STANDARD – FEATURED */}
            <Card
              className="
              bg-card
              border-primary
              shadow-[0_0_40px_rgba(255,215,0,0.25)]
              flex flex-col
              relative
              scale-100
              lg:scale-110
              z-10
            "
            >
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase">
                Vidhvaa Special
              </div>

              <CardHeader className="pb-2">
                <CardTitle className="text-lg sm:text-xl md:text-2xl font-bold text-primary">
                  Entry + Food
                </CardTitle>
              </CardHeader>

              <CardContent className="px-4 md:px-6">
                <div className="flex items-end gap-2 mb-4 leading-none">
                  <span className="text-sm text-muted-foreground line-through">
                    ₹1599
                  </span>
                  <span className="text-3xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-primary">
                    ₹1399
                  </span>
                  <span className="text-[11px] sm:text-xs md:text-xs text-muted-foreground font-normal whitespace-nowrap">
                    for 2 members
                  </span>
                </div>

                <p className="text-xs text-yellow-400 font-semibold mb-4 border-l-2 border-yellow-400 pl-2">
                  🎆 Valid ONLY on 07<sup>th</sup> Feb 2026
                </p>

                <ul className="space-y-3 text-xs sm:text-sm md:text-base">
                  <li className="flex items-center gap-3">
                    <Check size={16} className="text-primary" /> Everything in
                    Entry
                  </li>
                  <li className="flex items-center gap-3">
                    <Check size={16} className="text-primary" />
                    <span className="font-bold">Full Food Combo</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check size={16} className="text-primary" /> Concert Seating
                  </li>
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full min-h-[44px] bg-primary hover:bg-primary/90 
             font-bold text-sm sm:text-base md:text-base py-2.5"
                  onClick={() => navigate("/register")}
                >
                  Book Pass
                </Button>
              </CardFooter>
            </Card>

            {/* PREMIUM */}
            <Card className="bg-card/80 backdrop-blur-md border-white/10 flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base sm:text-lg md:text-xl font-bold">
                  Entry + Food
                </CardTitle>
              </CardHeader>

              <CardContent className="px-4 md:px-6">
                <div className="flex items-end gap-2 mb-4 leading-none">
                  <span className="text-sm text-muted-foreground line-through">
                    ₹3199
                  </span>
                  <span className="text-3xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-primary">
                    ₹2099
                  </span>
                  <span className="text-[11px] sm:text-xs md:text-xs text-muted-foreground font-normal whitespace-nowrap">
                    for 4 members
                  </span>
                </div>

                <p className="text-xs text-yellow-400 font-semibold mb-4 border-l-2 border-yellow-400 pl-2">
                  🎆 Valid ONLY on 07<sup>th</sup> Feb 2026
                </p>

                <ul className="space-y-2 text-xs sm:text-sm md:text-base">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" /> All Access Pass
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" /> Grand Festival
                    Feast
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-primary" />
                    Concert Seating
                  </li>
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  className="w-full bg-white/10 hover:bg-white/20 text-white py-2 text-sm"
                  onClick={() => navigate("/register")}
                >
                  Select Combo
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Terms & Conditions Section */}
      <section className="py-24 bg-midnight border-t border-white/5">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="bg-white/5 border-white/10 rounded-[3rem] p-12 backdrop-blur-3xl">
            <h2 className="text-4xl font-display font-black mb-12 text-center text-neon-red tracking-widest italic">
              TERMS & CONDITIONS
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {terms.map((term, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors"
                >
                  <CheckCircle2 className="w-6 h-6 text-neon-gold shrink-0 mt-1" />
                  <p className="text-white/70 font-medium leading-tight">
                    {term}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-16 pt-8 border-t border-white/10 text-center text-white/40">
              <p className="font-bold tracking-widest text-sm italic">
                An edtech brand of NB media tech private limited
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Floating WhatsApp Button */}
      <a
        href="https://api.whatsapp.com/send?phone=918925830061&text=Hello!%20Can%20I%20get%20more%20info%20about%20Vidhvaa%20Carnival%202026%3F"
        target="_blank"
        rel="noopener noreferrer"
        className="
    fixed
    bottom-6
    right-6
    z-[9999]
    w-14
    h-14
    sm:w-16
    sm:h-16
    rounded-full
    bg-[#25D366]
    flex
    items-center
    justify-center
    shadow-[0_0_25px_rgba(37,211,102,0.8)]
    hover:scale-110
    transition-transform
    animate-bounce
  "
      >
        <FaWhatsapp className="text-white text-2xl sm:text-3xl" />
      </a>

      {/* Footer */}
      <footer className="py-16 border-t border-white/10 text-center bg-midnight">
        {/* Logo */}
        <img
          src="https://d3t1ql1vwawnhc.cloudfront.net/adminpanel/carrermate/landing_page85527_IMG.png"
          alt="Vidhvaa Carnival"
          className="w-56 mx-auto mb-6 opacity-80 hover:scale-110 transition-transform duration-500"
        />

        {/* Social Icons */}
        <div className="flex justify-center gap-6 mb-6">
          <a
            href="https://www.facebook.com/share/1Be9tHqbe1/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 flex items-center justify-center rounded-full bg-[#3b5998] hover:bg-[#334d84] transition-colors"
          >
            <FaFacebookF className="text-white text-xl" />
          </a>
          <a
            href="https://www.instagram.com/vidhvaa_carnival/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 flex items-center justify-center rounded-full bg-[#406e94] hover:bg-[#355875] transition-colors"
          >
            <FaInstagram className="text-white text-xl" />
          </a>
          <a
            href="https://api.whatsapp.com/send?phone=918925830061&text=Hello!%20Can%20I%20get%20more%20info%20about%20Vidhvaa%20Carnival%202026%3F"
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1d9e74] hover:bg-[#157a5b] transition-colors"
          >
            <FaWhatsapp className="text-white text-xl" />
          </a>
        </div>

        {/* Footer Text */}
        <p className="text-white font-black tracking-widest text-sm mb-1">
          &copy; 2026 VIDHVAA CARNIVAL
        </p>
        <p className="text-white uppercase font-bold tracking-wide text-xs mb-2">
          Ulaga Tamil Sangam, Madurai
        </p>
        <p className="text-white text-xl font-semibold">
          Support:{" "}
          <span className="font-bold">
            8925830061 / 8925830062 / 8925830063
          </span>
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative w-full flex justify-center mt-4"
        >
          <div className="bg-black/50 backdrop-blur-lg border border-white/20 rounded-full px-4 py-2 flex items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.5)]">
            <p className="text-white/80 font-semibold text-sm sm:text-base md:text-lg mr-2">
              Live Visitors:
            </p>
            <span className="text-neon-gold font-extrabold text-lg sm:text-xl md:text-2xl drop-shadow-[0_0_15px_rgba(255,215,0,0.8)]">
              {clickCount !== null ? clickCount : "--"}
            </span>
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
