import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Activity,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Gauge,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Settings2,
  Smartphone,
  Sparkles,
  WalletCards,
  Wrench,
  X,
} from "lucide-react";
import { Navbar, SectionTitle, StatCard, Toast } from "./components/Shared";
import { useAuth } from "./hooks/useAuth";
import { mockApi } from "./services/mockApi";

const categories = ["All rooms", "Suite", "Deluxe", "Standard"];
const formatDate = (date) =>
  date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Select date";
const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function BookingModal({ room, onClose, onToast, initialDates }) {
  const [step, setStep] = useState(1);
  const [dates, setDates] = useState(initialDates);
  const [lock, setLock] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [paymentType, setPaymentType] = useState("upi");
  const [paymentMethod, setPaymentMethod] = useState({
    name: "Demo Guest",
    cardNumber: "4242424242424242",
    expiry: "12/30",
    cvv: "123",
    upiId: "guest@upi",
    bank: "HDFC Bank",
  });
  useEffect(() => {
    if (!lock) return undefined;
    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((lock.expiresAt - Date.now()) / 1000),
      );
      setSeconds(remaining);
      if (!remaining) setLock(null);
    }, 1000);
    return () => clearInterval(timer);
  }, [lock]);
  const nights =
    dates.checkIn && dates.checkOut
      ? Math.max(
          1,
          Math.ceil(
            (new Date(dates.checkOut) - new Date(dates.checkIn)) / 86400000,
          ),
        )
      : 1;
  const lockRoom = async () => {
    if (!dates.checkIn || !dates.checkOut || dates.checkOut <= dates.checkIn) {
      onToast("Please choose valid check-in and check-out dates.", "error");
      return;
    }
    setLoading(true);
    const next = await mockApi.lockRoom(room);
    setLock(next);
    setSeconds(300);
    setStep(2);
    setLoading(false);
  };
  const pay = async () => {
    if (!lock || seconds <= 0) {
      onToast("Your room lock has expired. Please begin again.", "error");
      setStep(1);
      setLock(null);
      return;
    }
    setLoading(true);
    try {
      const result = await mockApi.completeBooking({
        room,
        dates,
        lockId: lock.lockId,
        amount: room.price * nights,
        paymentMethod: { ...paymentMethod, type: paymentType },
      });
      setBooking(result);
      setStep(3);
    } catch (error) {
      onToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#071b33]/70 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[.2em] text-[#b28a3b]">
              Reservation flow
            </span>
            <h2 className="mt-1 font-display text-3xl text-[#071b33]">
              {booking ? "Your stay is confirmed" : room.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X />
          </button>
        </div>
        {booking ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={42} />
            </div>
            <p className="text-sm text-slate-500">
              We have sent your itinerary to your email.
            </p>
            <div className="my-6 rounded-2xl bg-[#f7f5ef] p-5 text-left">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-slate-500">Transaction ID</span>
                <b className="text-[#071b33]">{booking.transactionId}</b>
              </div>
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-slate-500">Stay dates</span>
                <b>
                  {formatDate(dates.checkIn)} - {formatDate(dates.checkOut)}
                </b>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-sm">
                <span className="text-slate-500">Total paid</span>
                <b className="text-lg text-[#0f756c]">
                  {formatINR(room.price * nights)}
                </b>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-[#071b33] py-3 font-bold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center gap-2">
              {["Dates", "Secure room", "Payment"].map((label, index) => (
                <div key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step > index ? "bg-[#0f756c] text-white" : "bg-slate-100 text-slate-400"}`}
                  >
                    {step > index + 1 ? "âœ“" : index + 1}
                  </span>
                  <span className="hidden text-xs font-semibold text-slate-500 sm:block">
                    {label}
                  </span>
                  {index < 2 && <div className="h-px flex-1 bg-slate-200" />}
                </div>
              ))}
            </div>
            {step === 1 && (
              <div>
                <div className="mb-5 grid grid-cols-2 gap-3">
                  <label className="text-sm font-semibold text-slate-700">
                    Check-in
                    <input
                      type="date"
                      min={new Date().toISOString().slice(0, 10)}
                      value={dates.checkIn}
                      onChange={(e) =>
                        setDates({ ...dates, checkIn: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#b28a3b]"
                    />
                  </label>
                  <label className="text-sm font-semibold text-slate-700">
                    Check-out
                    <input
                      type="date"
                      min={
                        dates.checkIn || new Date().toISOString().slice(0, 10)
                      }
                      value={dates.checkOut}
                      onChange={(e) =>
                        setDates({ ...dates, checkOut: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#b28a3b]"
                    />
                  </label>
                </div>
                <div className="mb-5 rounded-2xl bg-[#f7f5ef] p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Estimated total</span>
                    <b className="text-xl text-[#071b33]">
                      {formatINR(room.price * nights)}
                    </b>
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatINR(room.price)}/night - taxes included
                  </span>
                </div>
                <button
                  disabled={loading}
                  onClick={lockRoom}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#071b33] py-3.5 font-bold text-white disabled:opacity-60"
                >
                  {loading && (
                    <LoaderCircle className="animate-spin" size={17} />
                  )}{" "}
                  Check availability
                </button>
              </div>
            )}
            {step === 2 && (
              <div>
                <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-center gap-2 font-bold text-amber-900">
                    <LockKeyhole size={17} /> Room secured for you
                  </div>
                  <p className="mt-1 text-sm text-amber-800">
                    Complete payment before the inventory lock expires.
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-2xl font-bold text-amber-900">
                    <Clock3 size={20} />{" "}
                    {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                    {String(seconds % 60).padStart(2, "0")}
                  </div>
                </div>
                <div className="mb-4 grid grid-cols-3 gap-2">
                  {[
                    {
                      id: "upi",
                      label: "UPI",
                      description: "Google Pay, PhonePe",
                      icon: Smartphone,
                    },
                    {
                      id: "card",
                      label: "Card",
                      description: "Credit or debit",
                      icon: CreditCard,
                    },
                    {
                      id: "bank",
                      label: "Net banking",
                      description: "Choose your bank",
                      icon: Landmark,
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentType(option.id)}
                        className={`rounded-xl border p-3 text-left transition ${
                          paymentType === option.id
                            ? "border-[#0f756c] bg-[#eef7f5] ring-1 ring-[#0f756c]"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <Icon
                          size={20}
                          className={
                            paymentType === option.id
                              ? "text-[#0f756c]"
                              : "text-slate-400"
                          }
                        />
                        <b className="mt-2 block text-xs text-[#071b33]">
                          {option.label}
                        </b>
                        <span className="mt-1 hidden text-[10px] text-slate-400 sm:block">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mb-5 rounded-2xl border border-slate-200 p-4">
                  {paymentType === "upi" && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">
                        UPI ID
                        <div className="mt-2 flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-[#0f756c]">
                          <Smartphone size={16} className="text-slate-400" />
                          <input
                            value={paymentMethod.upiId}
                            onChange={(e) =>
                              setPaymentMethod({
                                ...paymentMethod,
                                upiId: e.target.value,
                              })
                            }
                            placeholder="name@bank"
                            className="w-full px-3 py-3 text-sm outline-none"
                          />
                        </div>
                      </label>
                      <p className="mt-2 text-xs text-slate-400">
                        A secure payment request will be sent to this UPI ID.
                      </p>
                    </div>
                  )}
                  {paymentType === "card" && (
                    <div className="space-y-3">
                      <label className="block text-sm font-semibold text-slate-700">
                        Name on card
                        <input
                          value={paymentMethod.name}
                          onChange={(e) =>
                            setPaymentMethod({
                              ...paymentMethod,
                              name: e.target.value,
                            })
                          }
                          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#0f756c]"
                        />
                      </label>
                      <label className="block text-sm font-semibold text-slate-700">
                        Card number
                        <div className="mt-2 flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-[#0f756c]">
                          <CreditCard size={16} className="text-slate-400" />
                          <input
                            value={paymentMethod.cardNumber}
                            onChange={(e) =>
                              setPaymentMethod({
                                ...paymentMethod,
                                cardNumber: e.target.value,
                              })
                            }
                            inputMode="numeric"
                            className="w-full px-3 py-3 text-sm outline-none"
                          />
                        </div>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-sm font-semibold text-slate-700">
                          Expiry
                          <input
                            value={paymentMethod.expiry}
                            onChange={(e) =>
                              setPaymentMethod({
                                ...paymentMethod,
                                expiry: e.target.value,
                              })
                            }
                            placeholder="MM/YY"
                            className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#0f756c]"
                          />
                        </label>
                        <label className="text-sm font-semibold text-slate-700">
                          CVV
                          <input
                            value={paymentMethod.cvv}
                            onChange={(e) =>
                              setPaymentMethod({
                                ...paymentMethod,
                                cvv: e.target.value,
                              })
                            }
                            inputMode="numeric"
                            type="password"
                            className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#0f756c]"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                  {paymentType === "bank" && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">
                        Choose your bank
                        <div className="mt-2 flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-[#0f756c]">
                          <Building2 size={16} className="text-slate-400" />
                          <select
                            value={paymentMethod.bank}
                            onChange={(e) =>
                              setPaymentMethod({
                                ...paymentMethod,
                                bank: e.target.value,
                              })
                            }
                            className="w-full bg-transparent px-3 py-3 text-sm outline-none"
                          >
                            <option>HDFC Bank</option>
                            <option>ICICI Bank</option>
                            <option>State Bank of India</option>
                            <option>Axis Bank</option>
                            <option>Kotak Mahindra Bank</option>
                          </select>
                        </div>
                      </label>
                      <p className="mt-2 text-xs text-slate-400">
                        You will be redirected to your bank for authorization.
                      </p>
                    </div>
                  )}
                </div>
                <div className="mb-4 flex justify-between rounded-xl bg-[#f7f5ef] px-4 py-3 text-sm">
                  <span className="text-slate-500">Amount to pay</span>
                  <b>{formatINR(room.price * nights)}</b>
                </div>
                <button
                  disabled={loading}
                  onClick={pay}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f756c] py-3.5 font-bold text-white disabled:opacity-60"
                >
                  {loading && (
                    <LoaderCircle className="animate-spin" size={17} />
                  )}{" "}
                  {!loading && <WalletCards size={17} />}{" "}
                  {loading
                    ? "Processing payment..."
                    : `Pay ${formatINR(room.price * nights)} securely`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function RoomCard({ room, onBook }) {
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden">
        <img
          src={room.image}
          alt={room.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0f756c]">
          {room.demand}
        </div>
        <div className="absolute bottom-3 right-3 rounded-full bg-[#071b33]/85 px-3 py-1 text-xs font-semibold text-white">
          {room.category}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-[#071b33]">{room.name}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {room.size} - Up to {room.guests} guests
            </p>
          </div>
          <div className="text-right">
            <b className="text-xl text-[#071b33]">{formatINR(room.price)}</b>
            <span className="block text-[11px] text-slate-400">per night</span>
          </div>
        </div>
        <div className="my-4 flex flex-wrap gap-2">
          {room.amenities.map((item) => (
            <span
              key={item}
              className="rounded-full bg-slate-50 px-2.5 py-1 text-xs text-slate-500"
            >
              {item}
            </span>
          ))}
        </div>
        <button
          disabled={room.availability !== "Available"}
          onClick={() => onBook(room)}
          className="w-full rounded-xl border border-[#071b33] py-2.5 text-sm font-bold text-[#071b33] transition hover:bg-[#071b33] hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-300"
        >
          {room.availability === "Available"
            ? "Book this room"
            : "Currently booked"}
        </button>
      </div>
    </article>
  );
}

function GuestPage({ onToast }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All rooms");
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("Harbour");
  const [dates, setDates] = useState({ checkIn: "", checkOut: "" });
  const [guests, setGuests] = useState(2);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [searchOpen, setSearchOpen] = useState(null);

  useEffect(() => {
    mockApi
      .getRooms()
      .then(setRooms)
      .finally(() => setLoading(false));
  }, []);
  const filtered = useMemo(
    () =>
      rooms.filter(
        (room) =>
          (category === "All rooms" || room.category === category) &&
          room.name.toLowerCase().includes(query.toLowerCase()) &&
          (destination === "Any destination" ||
            room.name.toLowerCase().includes(destination.toLowerCase()) ||
            destination === "Harbour"),
      ),
    [rooms, category, query, destination],
  );
  const openRoomSearch = () => {
    setSearchOpen(null);
    setQuery(destination === "Any destination" ? "" : destination);
    document
      .getElementById("room-collection")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      <section className="mesh-bg">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em] text-[#e4c47d]">
              <Sparkles size={13} /> Curated stays, thoughtfully delivered
            </span>
            <h1 className="mt-6 font-display text-5xl leading-[1.05] text-white sm:text-7xl">
              A more <span className="text-[#d4ae63]">beautiful</span> way to
              stay.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">
              Discover rooms designed around your rhythm, with intelligent rates
              and a seamless reservation experience from first search to
              check-in.
            </p>
          </div>
          <div className="mt-10 grid max-w-5xl grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md sm:grid-cols-5">
            <div className="relative col-span-2 rounded-xl bg-white p-3 sm:col-span-1">
              <button
                onClick={() =>
                  setSearchOpen(
                    searchOpen === "destination" ? null : "destination",
                  )
                }
                className="w-full text-left"
              >
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Destination
                </span>
                <b className="mt-1 block text-sm text-[#071b33]">
                  {destination}
                </b>
              </button>
              {searchOpen === "destination" && (
                <div className="absolute left-0 top-20 z-10 w-52 rounded-xl bg-white p-2 shadow-xl">
                  <button
                    onClick={() => {
                      setDestination("Harbour");
                      setSearchOpen(null);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    Harbour
                  </button>
                  <button
                    onClick={() => {
                      setDestination("Any destination");
                      setSearchOpen(null);
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    Any destination
                  </button>
                </div>
              )}
            </div>
            <label className="rounded-xl bg-white p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Check-in
              </span>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={dates.checkIn}
                onChange={(event) =>
                  setDates({ ...dates, checkIn: event.target.value })
                }
                className="mt-1 w-full text-sm font-bold text-[#071b33] outline-none"
              />
            </label>
            <label className="rounded-xl bg-white p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Check-out
              </span>
              <input
                type="date"
                min={dates.checkIn || new Date().toISOString().slice(0, 10)}
                value={dates.checkOut}
                onChange={(event) =>
                  setDates({ ...dates, checkOut: event.target.value })
                }
                className="mt-1 w-full text-sm font-bold text-[#071b33] outline-none"
              />
            </label>
            <div className="relative rounded-xl bg-white p-3">
              <button
                onClick={() =>
                  setSearchOpen(searchOpen === "guests" ? null : "guests")
                }
                className="w-full text-left"
              >
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Guests
                </span>
                <b className="mt-1 block text-sm text-[#071b33]">
                  {guests} guests
                </b>
              </button>
              {searchOpen === "guests" && (
                <div className="absolute right-0 top-20 z-10 flex w-48 items-center justify-between rounded-xl bg-white p-3 shadow-xl">
                  <span className="text-sm font-semibold">Guests</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                      className="h-7 w-7 rounded-full bg-slate-100"
                    >
                      âˆ’
                    </button>
                    <b>{guests}</b>
                    <button
                      onClick={() => setGuests(Math.min(8, guests + 1))}
                      className="h-7 w-7 rounded-full bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={openRoomSearch}
              className="col-span-2 rounded-xl bg-[#d4ae63] px-4 py-3 text-sm font-bold text-[#071b33] hover:bg-[#e4c47d] sm:col-span-1"
            >
              Search rooms
            </button>
          </div>
        </div>
      </section>
      <section
        id="room-collection"
        className="mx-auto max-w-7xl px-4 py-12 lg:px-8"
      >
        <SectionTitle
          eyebrow="The collection"
          title="Find your perfect room"
          description="Every room is prepared with the details that make a stay feel effortless."
          action={
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0f756c]">
              <Activity size={15} /> Live availability
            </div>
          }
        />
        <div className="mb-7 flex flex-wrap items-center gap-2">
          <div className="flex flex-1 flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${category === item ? "bg-[#071b33] text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:ring-[#0f756c]"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search roomsâ€¦"
            className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-[#0f756c] sm:w-52"
          />
        </div>
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="shimmer h-96 rounded-2xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((room) => (
              <RoomCard key={room.id} room={room} onBook={setSelectedRoom} />
            ))}
          </div>
        )}
        {!loading && !filtered.length && (
          <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
            No rooms match those filters.
          </div>
        )}
      </section>
      {selectedRoom && (
        <BookingModal
          room={selectedRoom}
          initialDates={dates}
          onClose={() => setSelectedRoom(null)}
          onToast={onToast}
        />
      )}
    </main>
  );
}

function AdminPage({ onToast }) {
  const [inventory, setInventory] = useState(null);
  const [health, setHealth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rate, setRate] = useState(28000);
  const [surge, setSurge] = useState(12);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [nextInventory, nextHealth] = await Promise.all([
        mockApi.getInventory(),
        mockApi.getHealth(),
      ]);
      setInventory(nextInventory);
      setHealth(nextHealth);
      onToast(
        `Inventory and service health refreshed at ${new Date().toLocaleTimeString()}.`,
      );
    } catch (error) {
      onToast(`Refresh failed: ${error.message}`, "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [onToast]);
  useEffect(() => {
    load();
  }, [load]);
  const saveRates = async (event) => {
    event.preventDefault();
    setSaving(true);
    await mockApi.updateRates({ baseRate: rate, surge });
    setSaving(false);
    onToast("Dynamic rate rules updated successfully.");
  };
  if (loading)
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="shimmer h-32 rounded-2xl bg-white" />
      </main>
    );
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8 lg:py-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[.22em] text-[#b28a3b]">
            Operations center
          </span>
          <h1 className="mt-1 font-display text-4xl text-[#071b33]">
            Good morning, manager.
          </h1>
          <p className="mt-2 text-slate-500">
            A clear view of today's rooms, rates, and service health.
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#071b33] hover:border-[#0f756c]"
        >
          {refreshing ? (
            <LoaderCircle className="animate-spin" size={16} />
          ) : (
            <RefreshCw size={16} />
          )}{" "}
          Refresh data
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total rooms"
          value={inventory.total}
          note="Across 3 room categories"
          icon={BedDouble}
          tone="navy"
        />
        <StatCard
          label="Available now"
          value={inventory.available}
          note={`${inventory.occupancy}% occupancy`}
          icon={CheckCircle2}
          tone="teal"
        />
        <StatCard
          label="Booked"
          value={inventory.booked}
          note={`${inventory.arrivals} arrivals today`}
          icon={CalendarDays}
          tone="gold"
        />
        <StatCard
          label="Maintenance"
          value={inventory.maintenance}
          note={`${inventory.departures} departures today`}
          icon={Wrench}
          tone="slate"
        />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
        <section>
          <SectionTitle
            eyebrow="Service mesh"
            title="System health"
            description="Live signals from the Eureka service registry and API Gateway."
          />
          <div className="space-y-3">
            {health.map((service) => (
              <div
                key={service.name}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0f756c]">
                  <Activity size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-sm text-[#071b33]">{service.name}</b>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Operational
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {service.detail}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {service.latency}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section>
          <SectionTitle
            eyebrow="Revenue intelligence"
            title="Dynamic rates"
            description="Adjust the base rate and demand surge for the Deluxe category."
          />
          <form
            onSubmit={saveRates}
            className="rounded-2xl bg-[#071b33] p-6 text-white shadow-lg"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <Settings2 className="mb-3 text-[#d4ae63]" size={22} />
                <h3 className="font-display text-2xl">Deluxe rooms</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Harbour Deluxe - GV-204
                </p>
              </div>
              <Gauge className="text-[#d4ae63]" />
            </div>
            <label className="block text-sm text-slate-300">
              Base nightly rate (INR)
              <div className="mt-2 flex items-center rounded-xl bg-white/10 px-4">
                <span className="text-[#d4ae63]">INR</span>
                <input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="w-full bg-transparent px-2 py-3 text-lg font-bold outline-none"
                />
              </div>
            </label>
            <label className="mt-5 block text-sm text-slate-300">
              Demand surge{" "}
              <span className="float-right font-bold text-[#d4ae63]">
                +{surge}%
              </span>
              <input
                type="range"
                min="0"
                max="40"
                value={surge}
                onChange={(e) => setSurge(e.target.value)}
                className="mt-4 w-full accent-[#d4ae63]"
              />
            </label>
            <div className="mt-5 rounded-xl bg-white/10 p-3 text-sm">
              <span className="text-slate-300">Live guest price</span>
              <b className="float-right text-[#d4ae63]">
                {formatINR(Math.round(rate * (1 + surge / 100)))}/night
              </b>
            </div>
            <button
              disabled={saving}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4ae63] py-3 font-bold text-[#071b33] disabled:opacity-60"
            >
              {saving && <LoaderCircle className="animate-spin" size={16} />}{" "}
              Publish rate update
            </button>
          </form>
        </section>
      </div>
      <section className="mt-10">
        <SectionTitle eyebrow="Room control" title="Inventory overview" />
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Room category</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Available</th>
                <th className="px-5 py-4">Rate</th>
                <th className="px-5 py-4">State</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-5 py-4 font-semibold text-[#071b33]">
                  Suites
                </td>
                <td className="px-5 py-4 text-slate-500">12</td>
                <td className="px-5 py-4 text-emerald-600">8</td>
                <td className="px-5 py-4">
                  {formatINR(42000)} - {formatINR(56000)}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    Healthy
                  </span>
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="px-5 py-4 font-semibold text-[#071b33]">
                  Deluxe
                </td>
                <td className="px-5 py-4 text-slate-500">20</td>
                <td className="px-5 py-4 text-emerald-600">13</td>
                <td className="px-5 py-4">
                  {formatINR(rate)} - {formatINR(Math.round(rate * 1.4))}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    Dynamic rate
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-semibold text-[#071b33]">
                  Standard
                </td>
                <td className="px-5 py-4 text-slate-500">16</td>
                <td className="px-5 py-4 text-emerald-600">10</td>
                <td className="px-5 py-4">
                  {formatINR(15500)} - {formatINR(21000)}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    Healthy
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function AppShell() {
  const { session, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, setToast] = useState(null);
  const role = location.pathname.startsWith("/admin") ? "admin" : "guest";
  const handleToast = useCallback(
    (message, type = "success") => setToast({ message, type }),
    [],
  );
  const onLogin = async (email, password) => {
    const next = await login(email, password);
    navigate(next.user.role === "admin" ? "/admin" : "/guest");
    setToast({
      message: `Signed in as ${next.user.role === "admin" ? "hotel admin" : "guest"}`,
    });
  };
  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <Navbar
        role={role}
        session={session}
        onLogin={onLogin}
        onLogout={logout}
        onNavigate={navigate}
      />
      <Routes>
        <Route path="/guest" element={<GuestPage onToast={handleToast} />} />
        <Route path="/admin" element={<AdminPage onToast={handleToast} />} />
        <Route path="*" element={<Navigate to="/guest" replace />} />
      </Routes>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-7 text-xs text-slate-400 lg:px-8">
          <span>(c) 2026 GrandVista Hospitality</span>
          <span className="flex items-center gap-1.5">
            <Activity size={13} className="text-[#0f756c]" /> All systems
            operational
          </span>
        </div>
      </footer>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
