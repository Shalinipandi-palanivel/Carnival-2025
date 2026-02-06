import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Ticket, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { navigate } from "wouter/use-browser-location";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from "@radix-ui/react-dialog";
import { DialogHeader } from "@/components/ui/dialog";

export default function CarnivalItRegister() {
  const [step, setStep] = useState(1);
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [vegCountUI, setVegCountUI] = useState(0);
  const [nonVegCountUI, setNonVegCountUI] = useState(0);
  // const [isOfferApplied, setIsOfferApplied] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);

  const [selectedPackages, setSelectedPackages] = useState<
    { id: string; name: string; price: number; qty: number }[]
  >([]);
  const prevFoodEligibleRef = useRef(0);

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    package?: string;
    food?: string;
  }>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    toggletop();
  }, []);

  const toggletop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  useEffect(() => {
    if (selectedPackages.length > 0) {
      setErrors((prev) => ({ ...prev, food: undefined, package: undefined }));
    }
  }, [selectedPackages]);

  const DEFAULT_PRICES = {
    child: 0,
    kids: 399,
    single: 499,
    combo2: 899,
    combo4: 1599,
  };
  const [prices, setPrices] = useState(DEFAULT_PRICES);
  const [offerLoading, setOfferLoading] = useState(false);

  const validateStepOne = () => {
    const newErrors: {
      name?: string;
      email?: string;
      phone?: string;
      package?: string;
      food?: string;
    } = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
      setErrors(newErrors);
      nameRef.current?.focus();
      return false;
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      setErrors(newErrors);
      emailRef.current?.focus();
      return false;
    }

    if (!/^[^\s@]+@[A-Za-z]+\.[A-Za-z]{2,}$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
      setErrors(newErrors);
      emailRef.current?.focus();
      return false;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Mobile number is required";
      setErrors(newErrors);
      phoneRef.current?.focus();
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Invalid mobile number";
      setErrors(newErrors);
      phoneRef.current?.focus();
      return false;
    }

    if (selectedPackages.length === 0) {
      newErrors.package = "Please select at least one package";
      setErrors(newErrors);
      return false;
    }

    const getQty = (id: string) =>
      selectedPackages.find((p) => p.id === id)?.qty || 0;

    const childQty = getQty("child");
    const adultQty =
      getQty("single") + getQty("combo2") * 2 + getQty("combo4") * 4;

    if (childQty > 0 && adultQty === 0) {
      newErrors.package =
        "Child tickets (0–5 years) require at least one Adult ticket";
      setErrors(newErrors);
      return false;
    }

    const foodEligibleTotal =
      getQty("kids") * 1 +
      getQty("single") * 1 +
      getQty("combo2") * 2 +
      getQty("combo4") * 4;

    if (vegCountUI + nonVegCountUI !== foodEligibleTotal) {
      newErrors.food = `Food count must match ${foodEligibleTotal} eligible members (kids & adults only)`;
      setErrors(newErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  useEffect(() => {
    const getQty = (id: string) =>
      selectedPackages.find((p) => p.id === id)?.qty || 0;

    // Total eligible people from selected packages
    const totalPeople =
      getQty("kids") * 1 +
      getQty("single") * 1 +
      getQty("combo2") * 2 +
      getQty("combo4") * 4;

    if (totalPeople === 0) {
      // No packages selected, reset counts
      setVegCountUI(0);
      setNonVegCountUI(0);
      prevFoodEligibleRef.current = 0;
      return;
    }

    // Preserve existing Non-Veg count if it fits in totalPeople
    const preservedNonVeg = Math.min(nonVegCountUI, totalPeople);
    // Remaining people are Veg
    const newVeg = totalPeople - preservedNonVeg;

    setVegCountUI(newVeg);
    setNonVegCountUI(preservedNonVeg);

    prevFoodEligibleRef.current = totalPeople;
  }, [selectedPackages]);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const dayParam = queryParams.get("day");
    if (dayParam) setSelectedDays([`day${dayParam}`]);
  }, []);

  const toggleDay = (dayId: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId],
    );
  };

  const loadRazorpayScript = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject();
      document.body.appendChild(script);
    });
  };

  const calculateTotal = () => {
    return selectedPackages.reduce((sum, pkg) => {
      return sum + getLatestPrice(pkg.id) * pkg.qty;
    }, 0);
  };
  const hasAdultTicket = selectedPackages.some((p) =>
    ["single", "combo2", "combo4"].includes(p.id),
  );

  useEffect(() => {
    const hasAdult = selectedPackages.some((p) =>
      ["single", "combo2", "combo4"].includes(p.id),
    );

    // Only remove "child" if there is no adult AND "child" exists
    if (!hasAdult && selectedPackages.some((p) => p.id === "child")) {
      setSelectedPackages((prev) => prev.filter((p) => p.id !== "child"));
    }
  }, [selectedPackages]);

  const getLatestPrice = (pkgId: string) => {
    switch (pkgId) {
      case "kids":
        return prices.kids;
      case "single":
        return prices.single;
      case "combo2":
        return prices.combo2;
      case "combo4":
        return prices.combo4;
      default:
        return 0;
    }
  };

  const PLAN_CODE = "CL2026JAN3101";
  const PLAN_NAME = "Carinval Program Jan-31 2026";
  const AUTH_TOKEN = "cFRkdU1CYUhrRWZmUnZ5KmRDbGRoTFpVMklrNzVW6578a920b0ac2";

  const calculatePersonCounts = () => {
    const getQty = (id: string) =>
      selectedPackages.find((p) => p.id === id)?.qty || 0;

    const childQty = getQty("child");
    const kidsQty = getQty("kids");
    const adultQty = getQty("single");
    const combo2Qty = getQty("combo2");
    const combo4Qty = getQty("combo4");
    const adults = adultQty + combo2Qty * 2 + combo4Qty * 4;
    const kids = kidsQty;
    const totalPersons = adultQty + combo2Qty * 2 + combo4Qty * 4 + kidsQty;

    return {
      kids,
      adults,
      totalPersons,
      child: childQty,
    };
  };

  const fetchOfferPrices = async (mobile: string) => {
    try {
      setOfferLoading(true);

      const res = await fetch(
        "https://node.vidhvaa.co.in/api/carnival/check-offer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${AUTH_TOKEN}`,
          },
          body: JSON.stringify({ userMobile: mobile }),
        },
      );

      const result = await res.json();

      if (result?.Status && result?.Data) {
        setPrices({
          child: 0,
          kids: Number(result.Data.kidsPlan),
          single: Number(result.Data.adultPlan),
          combo2: Number(result.Data.combo2Plan),
          combo4: Number(result.Data.combo4Plan),
        });
        // setIsOfferApplied(true);
      } else {
        setPrices({
          ...DEFAULT_PRICES,
          child: 0,
        });
        // setIsOfferApplied(false);
      }
    } catch (error) {
      console.error("Offer API error", error);
      setPrices({
        ...DEFAULT_PRICES,
        child: 0,
      });
      // setIsOfferApplied(false);
    } finally {
      setOfferLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 2) return;

    try {
      setLoading(true);

      const totalAmount = calculateTotal();

      const { child, kids, adults, totalPersons } = calculatePersonCounts();
      // const planType = isOfferApplied ? "2" : "1";
      const planType = "3";

      // ---------- FOOD COUNTS ----------

      const vegCount = String(vegCountUI);
      const nonvegCount = String(nonVegCountUI);

      // -------- PACKAGE COUNTS ----------
      const getQty = (id: string) =>
        selectedPackages.find((p) => p.id === id)?.qty || 0;

      const payload = {
        userName: formData.name,
        userMobile: formData.phone,
        userEmail: formData.email,
        planCode: PLAN_CODE,
        planName: PLAN_NAME,
        planType,
        childPlan: String(getQty("child")),
        kidsPlan: String(getQty("kids")),
        adultPlan: String(getQty("single")),
        combo2Plan: String(getQty("combo2")),
        combo4Plan: String(getQty("combo4")),
        totalAmount: String(totalAmount * 100),
        vegCount,
        nonvegCount,
        currency: "INR",
      };

      // -------- CREATE ORDER ----------
      const orderRes = await fetch(
        "https://node.vidhvaa.co.in/api/carnival/order-creation",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${AUTH_TOKEN}`,
          },
          body: JSON.stringify(payload),
        },
      );

      const orderData = await orderRes.json();
      if (!orderData?.Status) throw new Error("Order creation failed");

      const razorpayOrder = orderData.Data;

      await loadRazorpayScript();

      // -------- RAZORPAY ----------
      const options = {
        key: "rzp_live_7jKaQkFtxBaDEY",
        amount: razorpayOrder.amount * 100,
        currency: "INR",
        name: "Vidhvaa Carnival 2026",
        description: "Entry Pass",
        order_id: razorpayOrder.id,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#8B0000" },

        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(
              "https://node.vidhvaa.co.in/api/carnival/payment-verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${AUTH_TOKEN}`,
                },
                body: JSON.stringify({
                  userMobile: formData.phone,
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              },
            );

            const verifyData = await verifyRes.json();

            if (verifyData?.Status && verifyData.qrImage) {
              toast({
                title: "🎉 Payment Successful",
                description: "Your carnival pass is confirmed!",
                className: "bg-green-600 text-white border-none",
                duration: 3000,
              });

              // ✅ Navigate with ticket data
              setTimeout(() => {
                navigate("/ticket", {
                  state: {
                    qrImage: verifyData.qrImage,

                    name: formData.name,
                    mobile: formData.phone,
                    email: formData.email,

                    vegCount: vegCountUI,
                    nonVegCount: nonVegCountUI,

                    adults,
                    child,
                    kids: kids,
                    totalPersons,

                    totalAmount: calculateTotal(),

                    packages: selectedPackages.map((pkg) => ({
                      id: pkg.id,
                      name: pkg.name,
                      qty: pkg.qty,
                      price: pkg.price,
                    })),
                  },
                });
              }, 1000);
            } else {
              toast({
                title: "Payment verification failed",
                description: verifyData?.Message || "Please contact support",
                variant: "destructive",
              });
            }
          } catch (err) {
            console.error(err);
            toast({
              title: "Payment verification failed",
              description: "Something went wrong. Please try again.",
              variant: "destructive",
            });
          }
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a0b2e] text-[13px] sm:text-base text-foreground py-5 sm:py-8 px-3 sm:px-4 relative overflow-x-hidden font-sans">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-yellow-500/20 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[50%] translate-x-[-50%] w-[800px] h-[800px] bg-red-500/10 rounded-full blur-[150px]" />
      </div>
      <Dialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <DialogPortal>
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <DialogContent className="bg-[#1a0b2e] border border-white/10 text-white w-[90%] max-w-md p-6 rounded-lg shadow-lg">
              <DialogHeader>
                <DialogTitle>Exit booking?</DialogTitle>
                <DialogDescription className="text-white/70">
                  Are you sure you want to exit? Your entered details will be
                  lost.
                </DialogDescription>
              </DialogHeader>

              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowExitDialog(false)}
                >
                  No, Stay
                </Button>

                <Button
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={() => {
                    setShowExitDialog(false);
                    setLocation("/Vidhvaa_Carnival_2026_IT");
                  }}
                >
                  Yes, Exit
                </Button>
              </div>
            </DialogContent>
          </div>
        </DialogPortal>
      </Dialog>

      <div className="container max-w-4xl mx-auto relative z-10">
        {step === 1 && (
          <Button
            variant="ghost"
            className="mb-1 text-white/80 hover:text-white hover:bg-white/10"
            onClick={() => setShowExitDialog(true)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Carnival
          </Button>
        )}

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 md:gap-8">
          {/* Main Form Section */}
          <div className="md:col-span-8">
            <Card className="bg-card/90 backdrop-blur-xl border-primary/30 shadow-[0_0_40px_rgba(139,92,246,0.3)] overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-red-500 to-purple-600" />
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-carnival bg-gradient-to-r from-yellow-300 to-yellow-600 bg-clip-text text-transparent drop-shadow-sm">
                  {step === 1
                    ? "Get Your Carnival Pass"
                    : "Payment in Progress"}
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-3">
                <form onSubmit={handleSubmit}>
                  <AnimatePresence mode="wait">
                    {step === 1 ? (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <div className="space-y-4">
                          <div className="grid gap-4">
                            <div className="relative grid gap-2">
                              <Label htmlFor="name">Full Name*</Label>

                              <Input
                                ref={nameRef}
                                id="name"
                                maxLength={50}
                                value={formData.name}
                                onChange={(e) => {
                                  const value = e.target.value
                                    .replace(/[^a-zA-Z\s]/g, "")
                                    .slice(0, 50);
                                  setFormData({ ...formData, name: value });
                                  setErrors((prev) => ({
                                    ...prev,
                                    name: undefined,
                                  }));
                                }}
                                placeholder="Enter your name"
                                className={cn(
                                  "bg-white/5 border h-10 sm:h-12 text-sm sm:text-lg",
                                  errors.name
                                    ? "border-red-500 focus:ring-2 focus:ring-red-500"
                                    : "border-white/10 focus:border-primary/50",
                                )}
                              />

                              {errors.name && (
                                <p className="absolute -bottom-4 left-0 text-xs text-red-400">
                                  {errors.name}
                                </p>
                              )}
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                              <div className="relative grid gap-2">
                                <Label htmlFor="email">Email*</Label>

                                <Input
                                  ref={emailRef}
                                  value={formData.email}
                                  onChange={(e) => {
                                    setFormData({
                                      ...formData,
                                      email: e.target.value,
                                    });
                                    setErrors((prev) => ({
                                      ...prev,
                                      email: undefined,
                                    }));
                                  }}
                                  placeholder="Enter your email"
                                  className={cn(
                                    "bg-white/5 border h-10 sm:h-12",
                                    errors.email
                                      ? "border-red-500 focus:ring-red-500"
                                      : "border-white/10",
                                  )}
                                />

                                {errors.email && (
                                  <p className="absolute -bottom-4 left-0 text-xs text-red-400">
                                    {errors.email}
                                  </p>
                                )}
                              </div>

                              <div className="relative grid gap-2">
                                <Label htmlFor="phone">Phone*</Label>

                                <Input
                                  ref={phoneRef}
                                  id="phone"
                                  type="tel"
                                  value={formData.phone}
                                  onChange={(e) => {
                                    const value = e.target.value
                                      .replace(/\D/g, "")
                                      .slice(0, 10);

                                    setFormData({ ...formData, phone: value });
                                    setErrors((prev) => ({
                                      ...prev,
                                      phone: undefined,
                                    }));

                                    if (value.length === 10) {
                                      fetchOfferPrices(value);
                                    }

                                    if (value.length < 10) {
                                      setPrices(DEFAULT_PRICES);
                                      // setIsOfferApplied(false);
                                    }
                                  }}
                                  placeholder="Enter your phone number"
                                  className={cn(
                                    "bg-white/5 border h-10 sm:h-12 text-sm sm:text-lg",
                                    errors.phone
                                      ? "border-red-500 focus:ring-2 focus:ring-red-500"
                                      : "border-white/10 focus:border-primary/50",
                                  )}
                                />

                                {errors.phone && (
                                  <p className="absolute -bottom-4 left-0 text-xs text-red-400">
                                    {errors.phone}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 relative">
                          <Label className="flex items-center gap-2">
                            <Ticket className="w-6 h-6 text-yellow-400" />
                            Select Package*
                          </Label>

                          <div
                            className={cn(
                              "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-3",
                            )}
                          >
                            {[
                              {
                                id: "child",
                                name: "Child",
                                price: prices.child,
                                desc: "1 Kid",
                                color: "border-green-500/60",
                                age: "(0 years to 5 years)",
                              },
                              {
                                id: "kids",
                                name: "Kids",
                                price: prices.kids,
                                desc: "1 Kid",
                                color: "border-blue-500/60",
                                age: "(6 years to 13 years)",
                              },
                              {
                                id: "single",
                                name: "Adults",
                                price: prices.single,
                                desc: "1 Adult",
                                color: "border-purple-500/50",
                              },
                              {
                                id: "combo2",
                                name: "Combo 2",
                                price: prices.combo2,
                                desc: "2 Adults",
                                color: "border-yellow-500",
                              },
                              {
                                id: "combo4",
                                name: "Combo 4",
                                price: prices.combo4,
                                desc: "4 Adults",
                                color: "border-orange-500/50",
                              },
                            ].map((pkg) => {
                              const selectedPkg = selectedPackages.find(
                                (p) => p.id === pkg.id,
                              );

                              return (
                                <div
                                  key={pkg.id}
                                  className="relative w-full box-border"
                                >
                                  <input
                                    type="checkbox"
                                    id={pkg.id}
                                    checked={!!selectedPkg}
                                    onChange={(e) => {
                                      if (
                                        pkg.id === "child" &&
                                        e.target.checked &&
                                        !hasAdultTicket
                                      ) {
                                        setErrors((prev) => ({
                                          ...prev,
                                          package:
                                            "Child entry is allowed only with Adult tickets",
                                        }));
                                        return;
                                      }
                                      setErrors((prev) => ({
                                        ...prev,
                                        package: undefined,
                                      }));

                                      if (e.target.checked)
                                        setSelectedPackages([
                                          ...selectedPackages,
                                          {
                                            ...pkg,
                                            qty: pkg.id === "child" ? 0 : 1,
                                          },
                                        ]);
                                      else
                                        setSelectedPackages(
                                          selectedPackages.filter(
                                            (p) => p.id !== pkg.id,
                                          ),
                                        );
                                    }}
                                    className="sr-only"
                                  />

                                  <Label
                                    htmlFor={pkg.id}
                                    className={cn(
                                      "flex flex-col items-center justify-center p-3 rounded-xl border-2 bg-black/40 hover: cursor-pointer transition-all duration-300 h-full w-full",
                                      pkg.color,
                                      selectedPkg &&
                                        "bg-primary/20 scale-[1.02] shadow-md",
                                      pkg.id === "child" &&
                                        !hasAdultTicket &&
                                        "opacity-40 cursor-not-allowed",
                                    )}
                                  >
                                    <span className="text-lg font-bold text-white mb-1">
                                      {pkg.name}
                                    </span>
                                    <span
                                      className={cn(
                                        "text-2xl font-carnival mb-1",
                                        pkg.price === 0
                                          ? "text-green-400"
                                          : "text-yellow-400",
                                      )}
                                    >
                                      {pkg.price === 0
                                        ? "FREE"
                                        : `₹${pkg.price}`}
                                    </span>

                                    <span className="text-xs text-white/50">
                                      {pkg.desc}
                                    </span>
                                    <span className="text-xs text-white/50">
                                      {pkg.age}
                                    </span>

                                    {selectedPkg &&
                                      (pkg.id !== "child" ||
                                        hasAdultTicket) && (
                                        <div className="flex items-center gap-2 mt-2">
                                          <Button
                                            type="button"
                                            size="icon"
                                            variant="outline"
                                            disabled={
                                              (selectedPkg?.qty ?? 0) === 0
                                            }
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              setErrors((prev) => ({
                                                ...prev,
                                                package: undefined,
                                              }));

                                              setSelectedPackages((prev) => {
                                                let updated = prev.map((p) =>
                                                  p.id === pkg.id
                                                    ? {
                                                        ...p,
                                                        qty: Math.max(
                                                          0,
                                                          p.qty - 1,
                                                        ),
                                                      }
                                                    : p,
                                                );

                                                updated = updated.filter(
                                                  (p) =>
                                                    p.id === "child" ||
                                                    p.qty > 0,
                                                );

                                                const stillHasAdult =
                                                  updated.some(
                                                    (p) =>
                                                      p.id === "single" ||
                                                      p.id === "combo2" ||
                                                      p.id === "combo4",
                                                  );

                                                if (!stillHasAdult) {
                                                  updated = updated.filter(
                                                    (p) => p.id !== "child",
                                                  );
                                                }

                                                return updated;
                                              });
                                            }}
                                          >
                                            −
                                          </Button>

                                          <span className="text-white font-bold">
                                            {selectedPkg?.qty ?? 0}
                                          </span>

                                          <Button
                                            type="button"
                                            size="icon"
                                            variant="outline"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              setErrors((prev) => ({
                                                ...prev,
                                                package: undefined,
                                              }));
                                              setSelectedPackages(
                                                selectedPackages.map((p) =>
                                                  p.id === pkg.id
                                                    ? { ...p, qty: p.qty + 1 }
                                                    : p,
                                                ),
                                              );
                                            }}
                                          >
                                            +
                                          </Button>
                                        </div>
                                      )}
                                  </Label>
                                </div>
                              );
                            })}
                          </div>

                          {errors.package && (
                            <p className="text-red-500 text-sm mt-1">
                              {errors.package}
                            </p>
                          )}
                        </div>

                        <div className="space-y-4 mt-6 relative">
                          <Label className="flex flex-col gap-1">
                            <span className="flex items-center gap-2">
                              <Utensils className="w-5 h-5 text-orange-400" />
                              Food Preference*
                            </span>
                            <span className="text-sm text-gray-300 italic">
                              You can select Veg and Non-Veg as you wish 🙂
                            </span>
                          </Label>

                          <div className={cn("grid sm:grid-cols-2 gap-4")}>
                            {["veg", "nonveg"].map((type) => {
                              const isVeg = type === "veg";
                              const count = isVeg ? vegCountUI : nonVegCountUI;
                              const otherCount = isVeg
                                ? nonVegCountUI
                                : vegCountUI;

                              const handleIncrement = (isVeg: boolean) => {
                                if (isVeg) {
                                  if (nonVegCountUI === 0) return;

                                  setVegCountUI((v) => v + 1);
                                  setNonVegCountUI((n) => n - 1);
                                } else {
                                  if (vegCountUI === 0) return;

                                  setNonVegCountUI((n) => n + 1);
                                  setVegCountUI((v) => v - 1);
                                }
                              };

                              const handleDecrement = (isVeg: boolean) => {
                                if (isVeg) {
                                  if (vegCountUI === 0) return;

                                  setVegCountUI((v) => v - 1);
                                  setNonVegCountUI((n) => n + 1);
                                } else {
                                  if (nonVegCountUI === 0) return;

                                  setNonVegCountUI((n) => n - 1);
                                  setVegCountUI((v) => v + 1);
                                }
                              };

                              const handleCardClick = (
                                e: React.MouseEvent<HTMLDivElement>,
                              ) => {
                                // 🚫 Ignore clicks from + / − buttons
                                if ((e.target as HTMLElement).closest("button"))
                                  return;

                                if (selectedPackages.length === 0) {
                                  setErrors((p) => ({
                                    ...p,
                                    food: "Please select a package first",
                                  }));
                                  return;
                                }

                                // 🚫 IMPORTANT: do NOTHING if count is already 0
                                if (isVeg && vegCountUI === 0) return;
                                if (!isVeg && nonVegCountUI === 0) return;

                                // ✅ Safe swap logic
                                if (isVeg && nonVegCountUI > 0) {
                                  setVegCountUI(nonVegCountUI);
                                  setNonVegCountUI(0);
                                } else if (!isVeg && vegCountUI > 0) {
                                  setNonVegCountUI(vegCountUI);
                                  setVegCountUI(0);
                                }

                                setErrors((p) => ({ ...p, food: undefined }));
                              };

                              return (
                                <div
                                  key={type}
                                  className={cn(
                                    "p-4 rounded-xl flex justify-between items-center transition-colors duration-200 cursor-pointer",
                                    count > 0
                                      ? "bg-green-500/10 border border-green-500/30"
                                      : "bg-transparent border border-gray-300",
                                  )}
                                  onClick={handleCardClick}
                                >
                                  <p className={cn("font-bold text-green-400")}>
                                    {isVeg ? "Veg" : "Non-Veg"}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="outline"
                                      disabled={count === 0}
                                      className={cn(
                                        count === 0 &&
                                          "opacity-40 cursor-not-allowed",
                                      )}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (count === 0) return;
                                        handleDecrement(isVeg);
                                      }}
                                    >
                                      −
                                    </Button>

                                    <span className="text-white font-bold text-lg">
                                      {count}
                                    </span>

                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="outline"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleIncrement(isVeg);
                                      }}
                                      disabled={
                                        isVeg
                                          ? nonVegCountUI === 0
                                          : vegCountUI === 0
                                      }
                                    >
                                      +
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {errors.food && (
                            <p className="absolute -bottom-4 left-0 text-xs text-red-400">
                              {errors.food}
                            </p>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div className="p-4 rounded-xl bg-gradient-to-br from-purple-600/20 to-yellow-500/10 border border-white/10">
                            <p className="text-sm sm:text-lg font-semibold text-yellow-400">
                              🎉 Celebration – Prebookings Only
                            </p>
                            <p className="text-sm text-white/80 mt-1">
                              {/* 📅 31<sup>st</sup> Febuary 2026 */}
                               📅 07<sup>th</sup> February 2026
                            </p>
                            <p className="text-xs text-white/50 mt-2 italic">
                              This booking is valid only for the 07<sup>th</sup>{" "}
                              Feb .
                            </p>
                          </div>{" "}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  {step === 2 && (
                    <div className="md:col-span-4 flex flex-col gap-4">
                      <div className="p-6 bg-white/5 backdrop-blur-md border-l-4 border-primary rounded-xl shadow-2xl max-h-[auto] overflow-visible">
                        <p className="text-xl font-black mb-4 text-primary uppercase tracking-widest">
                          Carnival Essentials :
                        </p>
                        <ul className="space-y-3 text-base text-white/90 font-medium">
                          <li className="flex items-center gap-2">
                            <span className="text-primary">✦</span>
                            <span>
                              <strong>Kids Special:</strong> Entry is absolutely{" "}
                              <strong>FREE</strong> for children below 5 years.
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-primary">✦</span>
                            <span>
                              <strong>Grand Finale:</strong> Don't miss the{" "}
                              <strong>Mega URUMI BAND</strong> performance on
                              Feb 07<sup>th</sup>!!!
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className="md:col-span-4">
                        <Card className="bg-black/40 backdrop-blur-md border-white/10 static md:sticky md:top-24">
                          <CardHeader>
                            <CardTitle className="text-xl text-white">
                              Order Summary
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {selectedPackages.filter((pkg) => pkg.qty > 0)
                              .length > 0 ? (
                              selectedPackages
                                .filter((pkg) => pkg.qty > 0)
                                .map((pkg) => (
                                  <div
                                    key={pkg.id}
                                    className="flex justify-between text-sm"
                                  >
                                    <span className="text-white/60">
                                      {pkg.name} x {pkg.qty}
                                    </span>
                                    <span className="font-semibold text-white">
                                      ₹{getLatestPrice(pkg.id) * pkg.qty}
                                    </span>
                                  </div>
                                ))
                            ) : (
                              <p className="text-white/60 text-sm">
                                No packages selected
                              </p>
                            )}

                            <div className="border-t border-white/10 my-4 pt-4">
                              <div className="flex justify-between items-end">
                                <span className="text-lg text-white font-medium">
                                  Total
                                </span>
                                <span className="text-3xl font-carnival text-yellow-400">
                                  ₹{calculateTotal()}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 border-white/10 flex flex-row gap-4">
                    {step === 2 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setStep(1)}
                        className="flex-1 border-white/20 hover:bg-white/10"
                      >
                        Back
                      </Button>
                    )}
                    {step === 1 && (
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-[2] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-emerald-600 hover:to-green-500 text-white font-bold text-lg h-14 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                        onClick={(e) => {
                          e.preventDefault();

                          if (!validateStepOne()) return;

                          setStep(2);
                        }}
                      >
                        {loading ? "Processing..." : `Proceed`}
                        <ArrowLeft className="ml-2 h-5 w-5 rotate-180" />
                      </Button>
                    )}
                    {step === 2 && (
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-[2] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-emerald-600 hover:to-green-500 text-white font-bold text-lg h-14 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                      >
                        {loading ? "Processing..." : `Pay Now`}
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
