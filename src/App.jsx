import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, Home, ShoppingBag, User, MapPin, 
  Clock, Star, Plus, Minus, CreditCard, Phone, 
  MessageCircle, ChevronLeft, ChevronRight, ChevronDown,
  List, CheckCircle, LogOut, Utensils, Truck, 
  Edit2, Trash2, Wallet, Loader, ArrowRight, 
  X, Square, CheckSquare, Navigation, Send, Bike, Sparkles
} from 'lucide-react';

// --- GEMINI API UTILITY ---
const callGeminiAPI = async (prompt) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI.";
  } catch (error) {
    console.error("Gemini API failed:", error);
    return null;
  }
};

// --- 1. MOCK DATA & CONSTANTS ---

const INITIAL_RESTAURANTS = [
  { id: 6, name: "Ruth's Kitchen", rating: 4.9, time: "15-25 min", imgColor: "bg-purple-100", category: "Food" },
  { id: 1, name: "Java House", rating: 4.5, time: "30-40 min", imgColor: "bg-orange-100", category: "Food" },
  { id: 4, name: "KFC - Fast Food", rating: 4.5, time: "20-30 min", imgColor: "bg-red-600", text: "white", category: "Food" },
  { id: 7, name: "QuickMart", rating: 4.6, time: "30-45 min", imgColor: "bg-green-600", text: "white", category: "Grocery" },
  { id: 5, name: "Goodlife Pharmacy", rating: 4.8, time: "15-20 min", imgColor: "bg-blue-100", category: "Pharmacy" },
  { id: 8, name: "Thirsty Depot", rating: 4.3, time: "20-30 min", imgColor: "bg-yellow-100", category: "Drinks" },
];

const INITIAL_MENU = [
  { id: 101, restId: 6, name: "Chapati & Ndengu", price: 200, desc: "2 soft chapatis with stewed green grams", category: "Mains", inStock: true },
  { id: 102, restId: 6, name: "Beef Pilau", price: 350, desc: "Swahili spiced rice with beef", category: "Mains", inStock: true },
  { id: 103, restId: 6, name: "Masala Tea", price: 100, desc: "Spiced african tea", category: "Drinks", inStock: true },
  { id: 104, restId: 6, name: "Ugali & Sukuma", price: 150, desc: "Classic maize meal with kales", category: "Mains", inStock: true },
  { id: 1, restId: 4, name: "Chicken Bucket", price: 1500, desc: "8 pieces of crispy fried chicken", category: "Mains", inStock: true },
  { id: 2, restId: 4, name: "Fries Combo", price: 450, desc: "Large fries + soda", category: "Sides", inStock: true },
  { id: 701, restId: 7, name: "Fresha Milk 500ml", price: 65, desc: "Pasteurized fresh milk", category: "Dairy", inStock: true },
  { id: 702, restId: 7, name: "Festive Bread 400g", price: 60, desc: "White sliced bread", category: "Bakery", inStock: true },
  { id: 703, restId: 7, name: "Tray of Eggs (30)", price: 450, desc: "Fresh yellow yolk eggs", category: "Pantry", inStock: true },
];

const INITIAL_ORDERS = [
    {
        id: "#ORD-8821",
        customer: "James Mwangi",
        restId: 6,
        items: [
            { id: 101, name: "Chapati & Ndengu", price: 200, qty: 1, restId: 6 },
            { id: 103, name: "Masala Tea", price: 100, qty: 2, restId: 6 }
        ],
        total: 500, 
        status: "On Way",
        time: "Just now",
        driver: "Kevin Omondi",
        driverPhone: "0722 123 456",
        driverId: 99
    },
    {
        id: "#ORD-9901",
        customer: "Sarah K.",
        restId: 6,
        items: [{ id: 102, name: "Beef Pilau", price: 350, qty: 1, restId: 6 }],
        total: 450,
        status: "Ready", 
        time: "10 mins ago",
        driver: null,
        driverId: null
    }
];

const INITIAL_CHATS = {
    "#ORD-8821": [
        { sender: "driver", text: "I'm 5 minutes away.", time: "10:30 AM" },
        { sender: "customer", text: "Okay, gate is open.", time: "10:31 AM" }
    ]
};

const INITIAL_BALANCE = 5000; 
const VENDOR_ID = 6; 
const DRIVER_ID = 99; 

// --- SHARED COMPONENTS ---

const Toast = ({ message, onClose }) => (
  <div className="absolute top-24 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-2xl text-sm z-[100] animate-fade-in-down flex items-center gap-2 border border-gray-700">
    <CheckCircle size={18} className="text-green-400" />
    <span className="font-medium">{message}</span>
  </div>
);

const BottomNav = ({ active, navigate }) => (
    <div className="bg-white border-t border-gray-200 flex justify-around items-center py-3 pb-5 sticky bottom-0 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <button onClick={() => navigate('home')} className={`flex flex-col items-center transition-colors ${active === 'home' ? 'text-green-600' : 'text-gray-400 hover:text-green-400'}`}>
        <Home size={24} />
        <span className="text-[10px] font-bold mt-1">Home</span>
      </button>
      <button onClick={() => navigate('search')} className={`flex flex-col items-center transition-colors ${active === 'search' ? 'text-green-600' : 'text-gray-400 hover:text-green-400'}`}>
        <Search size={24} />
        <span className="text-[10px] font-bold mt-1">Search</span>
      </button>
      <button onClick={() => navigate('orders')} className={`flex flex-col items-center transition-colors ${active === 'orders' ? 'text-green-600' : 'text-gray-400 hover:text-green-400'} relative`}>
        <ShoppingBag size={24} />
        <span className="text-[10px] font-bold mt-1">Orders</span>
      </button>
      <button onClick={() => navigate('profile')} className={`flex flex-col items-center transition-colors ${active === 'profile' ? 'text-green-600' : 'text-gray-400 hover:text-green-400'}`}>
        <User size={24} />
        <span className="text-[10px] font-bold mt-1">Profile</span>
      </button>
    </div>
);

const ChatModal = ({ orderId, role, chats, onSend, onClose, partnerName }) => {
    const [msg, setMsg] = useState("");
    const messages = chats[orderId] || [];
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const handleSend = () => {
        if (!msg.trim()) return;
        onSend(orderId, { sender: role, text: msg, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) });
        setMsg("");
    };

    return (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md h-[80%] sm:h-[600px] sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl animate-slide-up">
                <div className="p-4 border-b flex justify-between items-center bg-green-600 text-white rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <User size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold">{partnerName}</h3>
                            <p className="text-xs opacity-80">Order {orderId}</p>
                        </div>
                    </div>
                    <button onClick={onClose}><X size={24} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50" ref={scrollRef}>
                    {messages.length === 0 && <p className="text-center text-gray-400 text-sm mt-10">Start the conversation...</p>}
                    {messages.map((m, i) => {
                        const isMe = m.sender === role;
                        return (
                            <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${isMe ? 'bg-green-500 text-white rounded-tr-none' : 'bg-white text-gray-800 border rounded-tl-none shadow-sm'}`}>
                                    <p>{m.text}</p>
                                    <p className={`text-[10px] text-right mt-1 ${isMe ? 'text-green-100' : 'text-gray-400'}`}>{m.time}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>
                <div className="p-3 border-t bg-white flex gap-2">
                    <input 
                        className="flex-1 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Type a message..."
                        value={msg}
                        onChange={e => setMsg(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSend()}
                    />
                    <button onClick={handleSend} className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition-colors">
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

const LoginScreen = ({ onLogin }) => (
  <div className="absolute inset-0 z-50 bg-gray-900 flex items-center justify-center p-4 font-sans">
    <div className="w-full max-w-md h-full bg-green-500 overflow-hidden flex flex-col items-center justify-center p-8 text-white relative">
      <div className="mb-8 text-center">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg animate-bounce-slow">
            <Utensils className="text-green-600" size={40} />
        </div>
        <h1 className="text-4xl font-bold mb-1">Glovo</h1>
        <p className="opacity-90">HCI Assignment Prototype v7.1</p>
      </div>
      <div className="space-y-3 w-full z-10">
        <button onClick={() => onLogin('customer')} className="w-full bg-white text-green-600 py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-gray-100 flex items-center justify-center gap-3">
          <User /> Login as Customer <span className="text-xs font-normal opacity-60">(Mary)</span>
        </button>
        <button onClick={() => onLogin('vendor')} className="w-full bg-green-800 text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-green-900 flex items-center justify-center gap-3">
          <Utensils /> Login as Vendor <span className="text-xs font-normal opacity-60">(Ruth)</span>
        </button>
        <button onClick={() => onLogin('driver')} className="w-full bg-black text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-gray-800 flex items-center justify-center gap-3">
          <Bike /> Login as Delivery <span className="text-xs font-normal opacity-60">(Kevin)</span>
        </button>
      </div>
    </div>
  </div>
);

// --- CUSTOMER SCREENS ---

const HomeScreen = ({ navigate, restaurants, onLogout }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCat, setActiveCat] = useState("All");

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (activeCat === "All" || r.category === activeCat) 
  );

  const CATEGORIES = [
    { name: "Food", icon: "🍔", color: "bg-yellow-100" },
    { name: "Drinks", icon: "🥤", color: "bg-blue-100" },
    { name: "Pharmacy", icon: "💊", color: "bg-green-100" },
    { name: "Grocery", icon: "🥦", color: "bg-orange-100" },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-green-600">Glovo</h1>
          <button onClick={onLogout} className="p-2 bg-red-50 text-red-500 rounded-full hover:bg-red-100" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search restaurants, groceries..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-20">
        <div className="grid grid-cols-4 gap-4 mb-6">
          {CATEGORIES.map((cat) => (
            <button 
                key={cat.name} 
                onClick={() => setActiveCat(activeCat === cat.name ? "All" : cat.name)}
                className={`flex flex-col items-center transition-transform active:scale-95 ${activeCat === cat.name ? 'opacity-100' : 'opacity-70'}`}
            >
              <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center text-2xl mb-1 shadow-sm border-2 ${activeCat === cat.name ? 'border-green-500' : 'border-transparent'}`}>
                {cat.icon}
              </div>
              <span className="text-xs font-medium text-gray-700">{cat.name}</span>
            </button>
          ))}
        </div>

        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-4 mb-6 text-white shadow-md relative overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow">
          <div className="relative z-10">
            <h3 className="font-bold text-lg">Free Delivery</h3>
            <p className="text-sm opacity-90">On all Grocery orders &gt; KSh 1000</p>
          </div>
          <div className="absolute -right-4 -bottom-4 text-8xl opacity-20 group-hover:scale-110 transition-transform duration-500">🥦</div>
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-3">Stores & Restaurants ({filteredRestaurants.length})</h2>
        <div className="space-y-3">
          {filteredRestaurants.map((res) => (
            <div 
              key={res.id} 
              onClick={() => navigate('menu', res)}
              className="bg-white p-3 rounded-xl shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition-all border border-transparent hover:border-green-100 active:scale-[0.98]"
            >
              <div className={`w-16 h-16 ${res.imgColor} ${res.text ? `text-${res.text}` : ''} rounded-lg flex items-center justify-center font-bold text-xs text-gray-700 shadow-inner`}>
                {res.name.substring(0,2).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800">{res.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1 text-yellow-500"><Star size={14} fill="currentColor" /> {res.rating}</span>
                  <span>•</span>
                  <span>{res.category}</span>
                  <span>•</span>
                  <span>{res.time}</span>
                </div>
              </div>
              <ChevronRight className="text-gray-300" />
            </div>
          ))}
        </div>
      </div>
      <BottomNav active="home" navigate={navigate} />
    </div>
  );
};

const MenuScreen = ({ navigate, restaurant, items, cart, addToCart, showToast }) => {
  const relevantItems = items.filter(i => i.restId === (restaurant && restaurant.id));
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const groupedItems = relevantItems.reduce((acc, item) => {
    const cat = item.category || "Others";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  if (!restaurant) return <div className="p-4 text-center mt-20">No Restaurant Selected.</div>;

  return (
    <div className="flex flex-col h-full bg-white">
      <div className={`h-48 ${restaurant.imgColor ? restaurant.imgColor.replace('100', '500') : 'bg-gray-500'} relative flex flex-col justify-end p-4 text-white transition-colors`}>
        <button onClick={() => navigate('home')} className="absolute top-4 left-4 bg-black/20 p-2 rounded-full backdrop-blur-sm hover:bg-black/30 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-3xl font-bold shadow-sm">{restaurant.name}</h1>
        <div className="flex gap-3 text-sm opacity-90 mt-1 font-medium">
          <span className="flex items-center gap-1"><Star size={14} fill="currentColor" /> {restaurant.rating}</span>
          <span>•</span>
          <span>{restaurant.time}</span>
          <span>•</span>
          <span>Delivery: KSh 100</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {Object.keys(groupedItems).length > 0 ? Object.entries(groupedItems).map(([category, catItems]) => (
          <div key={category} className="mb-6">
             <h2 className="font-bold text-xl mb-3 text-gray-800 border-l-4 border-green-500 pl-3">{category}</h2>
             <div className="space-y-4">
               {catItems.map((item) => (
                 <div key={item.id} className={`flex justify-between items-start border-b border-gray-100 pb-4 ${!item.inStock ? 'opacity-50 grayscale' : ''}`}>
                   <div className="flex-1 pr-4">
                     <h3 className="font-bold text-gray-800">{item.name}</h3>
                     <p className="text-sm text-gray-500 my-1">{item.desc}</p>
                     <p className="font-semibold text-green-600">KSh {item.price}</p>
                     {!item.inStock && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">Out of Stock</span>}
                   </div>
                   <button 
                     onClick={() => {
                        if(item.inStock) {
                          addToCart(item, restaurant.id);
                          showToast(`Added ${item.name}`);
                        }
                     }}
                     disabled={!item.inStock}
                     className={`px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 ${item.inStock ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                   >
                     ADD +
                   </button>
                 </div>
               ))}
             </div>
          </div>
        )) : <p className="text-gray-400 text-center py-10">Items loading...</p>}
      </div>

      {cartCount > 0 && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 z-20">
          <button 
            onClick={() => navigate('checkout')}
            className="w-full bg-green-500 text-white py-4 rounded-xl font-bold text-lg flex justify-between px-6 shadow-lg hover:bg-green-600 transition-colors active:scale-[0.99]"
          >
            <span className="bg-green-700 px-2 py-0.5 rounded text-sm flex items-center">{cartCount}</span>
            <span>View Cart</span>
            <span>KSh {cartTotal}</span>
          </button>
        </div>
      )}
    </div>
  );
};

const CheckoutScreen = ({ navigate, cart, placeOrder, balance, onPaymentSuccess, onTopUp, userAddress, setUserAddress, updateCartItem, showToast, paymentMethod, paymentDetails, setPaymentMethod, setPaymentDetails, handleSmartTopUp }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [tempAddress, setTempAddress] = useState(userAddress);

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = 100;
  const finalTotal = cartTotal + deliveryFee;
  
  const handleSaveAddress = () => {
      if (tempAddress.trim()) {
          setUserAddress(tempAddress);
          setIsEditingAddress(false);
          showToast("Address Updated");
      }
  };

  const handleConfirm = () => {
      setError(null);
      setIsProcessing(true);

      setTimeout(() => {
          if (balance < finalTotal && paymentMethod !== "Cash") {
              setIsProcessing(false);
              setError("Insufficient wallet balance. Please top up or use Cash.");
              return;
          }

          const orderRestId = cart.length > 0 ? cart[0].restId : 4;
          const newOrder = {
              id: "#" + Math.floor(10000 + Math.random() * 90000),
              customer: "Mary",
              restId: orderRestId,
              items: cart,
              total: finalTotal,
              status: "Pending", 
              time: "Just now",
              driver: null,
              driverId: null
          };
          
          if (paymentMethod !== "Cash") onPaymentSuccess(finalTotal);
          placeOrder(newOrder);
          setIsProcessing(false);
          navigate('orders'); // Redirect to orders after success
      }, 2000);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white p-4 flex items-center shadow-sm sticky top-0 z-10">
        <button onClick={() => navigate('menu')} className="mr-4 text-gray-600 hover:bg-gray-100 p-1 rounded-full"><ChevronLeft /></button>
        <h1 className="font-bold text-lg">Checkout</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        <div className="bg-gradient-to-r from-green-600 to-green-500 p-4 rounded-xl shadow-sm text-white flex justify-between items-center">
           <div className="flex items-center gap-3">
             <div className="bg-white/20 p-2 rounded-full"><Wallet size={20} /></div>
             <div>
               <p className="text-xs opacity-80">Wallet Balance</p>
               <p className="font-bold text-xl">KSh {balance.toLocaleString()}</p>
             </div>
           </div>
           <button onClick={handleSmartTopUp} className="bg-white text-green-600 px-3 py-1 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 active:scale-95 transition-transform">Top Up</button>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
          {isEditingAddress ? (
              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <label className="text-xs font-bold text-green-800 mb-1 block">Update Address:</label>
                  <input 
                      className="w-full p-2 border border-green-300 rounded text-sm mb-2 focus:outline-none focus:ring-1 focus:ring-green-600"
                      value={tempAddress}
                      onChange={(e) => setTempAddress(e.target.value)}
                      autoFocus
                  />
                  <div className="flex gap-2">
                      <button onClick={handleSaveAddress} className="flex-1 bg-green-600 text-white py-1 rounded text-xs font-bold">Save</button>
                      <button onClick={() => setIsEditingAddress(false)} className="flex-1 bg-gray-300 text-gray-700 py-1 rounded text-xs font-bold">Cancel</button>
                  </div>
              </div>
          ) : (
              <>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                    <MapPin size={18} className="text-green-500" /> Delivery Address
                    </h3>
                    <button onClick={() => { setIsEditingAddress(true); setTempAddress(userAddress); }} className="text-green-600 text-sm font-medium hover:underline">
                        Edit
                    </button>
                </div>
                <div className="pl-6">
                    <p className="font-bold text-gray-800">Mary Atieno</p>
                    <p className="text-gray-500 text-sm">{userAddress}</p>
                </div>
              </>
          )}
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
           <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <List size={18} className="text-green-500" /> Order Summary
            </h3>
           <div className="space-y-2 text-sm">
             {cart.map(item => (
                 <div key={item.id} className="flex justify-between items-center border-b border-dashed border-gray-100 pb-2">
                     <div className="flex-1">
                        <span className="font-medium text-gray-800">{item.name}</span>
                        <div className="text-xs text-gray-500">KSh {item.price} each</div>
                     </div>
                     <div className="flex items-center gap-3">
                        <button onClick={() => updateCartItem(item.id, -1)} className="bg-gray-100 p-1 rounded text-gray-600 hover:bg-gray-200"><Minus size={14}/></button>
                        <span className="font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateCartItem(item.id, 1)} className="bg-green-100 p-1 rounded text-green-600 hover:bg-green-200"><Plus size={14}/></button>
                     </div>
                     <span className="font-bold ml-4 w-16 text-right">KSh {item.price * item.qty}</span>
                 </div>
             ))}
             <div className="flex justify-between pt-2 border-t border-dashed mt-2">
                 <span className="text-gray-500">Delivery Fee</span>
                 <span>KSh {deliveryFee}</span>
             </div>
             <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
               <span>Total</span>
               <span>KSh {finalTotal}</span>
             </div>
           </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            <CreditCard size={18} className="text-green-500" /> Payment Method
          </h3>
          <div className="space-y-3">
             <div className="text-sm text-gray-600 mb-2">Using: <span className="font-bold">{paymentMethod}</span></div>
             <div className="text-xs text-gray-400">
               {paymentMethod === 'M-Pesa' && paymentDetails.phone && `Phone: ${paymentDetails.phone}`}
               {paymentMethod === 'Credit Card' && paymentDetails.cardNumber && `Card: **** **** **** ${paymentDetails.cardNumber.slice(-4)}`}
             </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-100 text-red-600 text-sm text-center mx-4 rounded-lg mb-2 border border-red-200 animate-pulse">
            {error}
        </div>
      )}

      <div className="p-4 bg-white border-t">
        <button 
          onClick={handleConfirm}
          disabled={isProcessing}
          className={`w-full text-white py-3 rounded-xl font-bold text-lg shadow-md transition-all flex items-center justify-center gap-2 ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600 active:scale-95'}`}
        >
          {isProcessing ? (
             <>
               <Loader className="animate-spin" size={20} /> Processing...
             </>
          ) : (
             `Pay KSh ${finalTotal.toLocaleString()}`
          )}
        </button>
      </div>
    </div>
  );
};

const OrdersScreen = ({ navigate, orders, openChat, confirmReceipt }) => {
    return (
        <div className="flex flex-col h-full bg-gray-50">
             <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex justify-between items-center">
                <h1 className="font-bold text-xl text-green-600">My Orders</h1>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {orders.length === 0 && <p className="text-center text-gray-400 mt-10">No active orders</p>}
                {orders.map(order => (
                    <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-gray-50 p-3 flex justify-between items-center">
                            <span className="font-bold text-gray-700">{order.id}</span>
                            <span className={`text-xs font-bold px-2 py-1 rounded ${order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{order.status}</span>
                        </div>
                        <div className="p-4">
                            <h3 className="font-bold text-lg mb-1">{order.items[0].name} {order.items.length > 1 && `+ ${order.items.length - 1} more`}</h3>
                            <p className="text-sm text-gray-500 mb-4">{order.time} • KSh {order.total}</p>
                            
                            {order.status === 'On Way' && (
                                <div className="bg-green-50 p-3 rounded-lg border border-green-100 mb-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-xs font-bold text-green-700 flex items-center gap-1"><Truck size={12}/> Delivery on the way</span>
                                        <span className="text-xs text-gray-500">5 mins away</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"><User size={14}/></div>
                                        <div className="flex-1">
                                            <p className="text-sm font-bold">{order.driver}</p>
                                            <p className="text-xs text-gray-500">{order.driverPhone}</p>
                                        </div>
                                        <button onClick={() => openChat(order.id, 'driver')} className="p-2 bg-blue-100 text-blue-600 rounded-full"><MessageCircle size={18}/></button>
                                        <button onClick={() => alert(`Calling ${order.driverPhone}`)} className="p-2 bg-green-100 text-green-600 rounded-full"><Phone size={18}/></button>
                                    </div>
                                </div>
                            )}

                            {order.status === 'On Way' && (
                                <button onClick={() => confirmReceipt(order.id)} className="w-full py-3 bg-green-600 text-white rounded-xl font-bold shadow-md hover:bg-green-700">
                                    Confirm Order Received
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <BottomNav active="orders" navigate={navigate} />
        </div>
    );
};

// --- UPDATED PROFILE SCREEN ---
const ProfileScreen = ({ navigate, balance, onLogout, onTopUp, userAddress, setUserAddress, paymentMethod, setPaymentMethod, paymentDetails, setPaymentDetails, handleSmartTopUp }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [tempAddress, setTempAddress] = useState(userAddress);

    const handleSaveAddress = () => {
        if (tempAddress.trim()) {
            setUserAddress(tempAddress);
            setIsEditing(false);
        }
    };

    const handleCancelEdit = () => {
        setTempAddress(userAddress);
        setIsEditing(false);
    };

    const handlePaymentChange = (e) => {
        const method = e.target.value;
        setPaymentMethod(method);
        
        if (method === "M-Pesa") {
            const phone = window.prompt("Enter M-Pesa Phone Number:", paymentDetails.phone || "07");
            if (phone) setPaymentDetails(prev => ({ ...prev, phone }));
        } else if (method === "Credit Card") {
            const card = window.prompt("Enter Card Number:", paymentDetails.cardNumber || "");
            if (card) setPaymentDetails(prev => ({ ...prev, cardNumber: card }));
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50">
             <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex justify-between items-center">
                <h1 className="font-bold text-xl text-green-600">My Profile</h1>
                <button onClick={onLogout} className="text-red-500"><LogOut size={20}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="bg-gradient-to-r from-green-600 to-green-500 p-6 rounded-2xl text-white shadow-lg relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-1 opacity-90">
                            <Wallet size={18} />
                            <span className="text-sm font-medium">Wallet Balance</span>
                        </div>
                        <h2 className="text-3xl font-bold mb-4">KSh {balance.toLocaleString()}</h2>
                        <button 
                            onClick={handleSmartTopUp}
                            className="bg-white text-green-700 px-6 py-2 rounded-lg font-bold text-sm shadow hover:bg-gray-50 active:scale-95 transition-transform"
                        >
                            + Top Up
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    {isEditing ? (
                        <div className="p-4 border-b bg-green-50 animate-fade-in">
                            <label className="text-xs font-bold text-green-800 mb-1 block">Update Address:</label>
                            <input 
                                className="w-full p-2 border border-green-300 rounded-lg text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                                value={tempAddress}
                                onChange={(e) => setTempAddress(e.target.value)}
                                autoFocus
                            />
                            <div className="flex gap-2">
                                <button onClick={handleSaveAddress} className="flex-1 bg-green-600 text-white py-1.5 rounded-md text-xs font-bold hover:bg-green-700">Save</button>
                                <button onClick={handleCancelEdit} className="flex-1 bg-gray-200 text-gray-700 py-1.5 rounded-md text-xs font-bold hover:bg-gray-300">Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <button onClick={() => { setIsEditing(true); setTempAddress(userAddress); }} className="w-full p-4 flex items-center justify-between border-b hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-50 p-2 rounded-full text-blue-600"><MapPin size={20}/></div>
                                <div className="text-left">
                                    <p className="font-bold text-gray-800">Delivery Address</p>
                                    <p className="text-xs text-gray-500 truncate max-w-[200px]">{userAddress}</p>
                                </div>
                            </div>
                            <Edit2 size={16} className="text-gray-400" />
                        </button>
                    )}

                    {/* Updated Payment Method Dropdown */}
                    <div className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="bg-orange-50 p-2 rounded-full text-orange-600"><CreditCard size={20}/></div>
                            <div className="flex flex-col">
                                <p className="font-bold text-gray-800 text-sm">Payment Method</p>
                                <p className="text-xs text-gray-400">
                                    {paymentMethod === 'M-Pesa' && paymentDetails.phone ? paymentDetails.phone : 
                                     paymentMethod === 'Credit Card' && paymentDetails.cardNumber ? `**** ${paymentDetails.cardNumber.slice(-4)}` : 
                                     'Select preferred'}
                                </p>
                            </div>
                        </div>
                        <div className="relative">
                            <select
                                value={paymentMethod}
                                onChange={handlePaymentChange}
                                className="appearance-none bg-gray-50 border border-gray-200 text-sm text-gray-700 font-medium pl-4 pr-10 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent cursor-pointer hover:bg-gray-100 transition-all shadow-sm"
                            >
                                <option value="M-Pesa">M-Pesa</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="Cash on Delivery">Cash on Delivery</option>
                            </select>
                            <ChevronDown size={16} className="text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>
            <BottomNav active="profile" navigate={navigate} />
        </div>
    );
};

// --- (SearchScreen, DeliveryApp, VendorApp, and Main App Orchestrator remain unchanged) ---
// ... SearchScreen code ...
const SearchScreen = ({ navigate, menuItems, restaurants }) => {
    const [query, setQuery] = useState("");
    const [isAiMode, setIsAiMode] = useState(false);
    const [aiResults, setAiResults] = useState(null);
    const [loading, setLoading] = useState(false);

    const standardResults = useMemo(() => {
        if (!query) return [];
        return menuItems.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
    }, [query, menuItems]);

    const handleAiSearch = async () => {
        if (!query) return;
        setLoading(true);
        setAiResults(null);
        
        const prompt = `
            You are a food concierge. Here is a menu: ${JSON.stringify(menuItems.map(i => ({id: i.id, name: i.name, category: i.category, desc: i.desc})))}. 
            The user says: "${query}". 
            Return a JSON array of the IDs of the best 3 matching items. Example: [101, 102]. 
            Do not output markdown, just the raw JSON array.
        `;

        const resultText = await callGeminiAPI(prompt);
        if (resultText) {
            try {
                const cleanJson = resultText.replace(/```json/g, '').replace(/```/g, '').trim();
                const ids = JSON.parse(cleanJson);
                const items = menuItems.filter(i => ids.includes(i.id));
                setAiResults(items);
            } catch (e) {
                console.error("AI Parse Error", e);
            }
        }
        setLoading(false);
    };

    return (
        <div className="flex flex-col h-full bg-white">
            <div className="p-4 border-b bg-white z-10 sticky top-0">
                <h1 className="font-bold text-xl mb-3 flex items-center gap-2">
                    {isAiMode ? <><Sparkles className="text-purple-500"/> AI Concierge</> : "Search"}
                </h1>
                
                <div className="relative mb-2">
                    {isAiMode ? <Sparkles className="absolute left-3 top-3 text-purple-500 animate-pulse" size={18} /> : <Search className="absolute left-3 top-3 text-gray-400" size={18} />}
                    <input 
                        className={`w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 transition-all ${isAiMode ? 'bg-purple-50 focus:ring-purple-500 border-purple-200' : 'bg-gray-100 focus:ring-green-500'}`}
                        placeholder={isAiMode ? "What are you craving? (e.g. spicy breakfast)" : "Search food, drinks..."} 
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && isAiMode && handleAiSearch()}
                    />
                </div>

                <button 
                    onClick={() => { setIsAiMode(!isAiMode); setQuery(""); setAiResults(null); }}
                    className={`text-xs font-bold flex items-center gap-1 px-3 py-1 rounded-full border transition-colors ${isAiMode ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}
                >
                    {isAiMode ? "Switch to Standard Search" : "✨ Switch to AI Assistant"}
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
                {loading && (
                    <div className="text-center py-10 text-purple-500 animate-pulse flex flex-col items-center gap-2">
                        <Sparkles size={32} className="animate-spin"/>
                        <span>Consulting the food gods...</span>
                    </div>
                )}

                {isAiMode && !loading && aiResults && (
                    <div className="mb-4">
                        <p className="text-xs font-bold text-purple-600 uppercase mb-2">✨ Top Recommendations</p>
                        {aiResults.length === 0 && <p className="text-gray-400 text-sm">No matches found for your craving.</p>}
                        {aiResults.map(item => {
                            const rest = restaurants.find(r => r.id === item.restId);
                            return (
                                <div key={item.id} onClick={() => navigate('menu', rest)} className="flex justify-between items-center p-3 border border-purple-100 bg-purple-50/50 rounded-xl mb-2 hover:bg-purple-50 cursor-pointer">
                                    <div>
                                        <h3 className="font-bold text-gray-800">{item.name}</h3>
                                        <p className="text-xs text-gray-500">{rest && rest.name}</p>
                                    </div>
                                    <span className="font-bold text-purple-600">KSh {item.price}</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {isAiMode && !loading && !aiResults && (
                    <div className="text-center mt-10 text-gray-400 px-6">
                        <Sparkles className="mx-auto mb-2 opacity-50" size={40}/>
                        <p className="text-sm">Tell me what you're in the mood for, and I'll find the perfect meal!</p>
                        <button onClick={handleAiSearch} className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-full font-bold text-sm shadow-lg hover:bg-purple-700">Find Food</button>
                    </div>
                )}

                {!isAiMode && (
                    <>
                        {standardResults.map(item => {
                            const rest = restaurants.find(r => r.id === item.restId);
                            return (
                                <div key={item.id} onClick={() => navigate('menu', rest)} className="flex justify-between items-center p-3 border rounded-xl mb-2 hover:bg-gray-50 cursor-pointer">
                                    <div>
                                        <h3 className="font-bold text-gray-800">{item.name}</h3>
                                        <p className="text-xs text-gray-500">{rest && rest.name}</p>
                                    </div>
                                    <span className="font-bold text-green-600">KSh {item.price}</span>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
            <BottomNav active="search" navigate={navigate} />
        </div>
    );
};

// ... DeliveryApp code ...
const DeliveryApp = ({ orders, updateStatus, showToast, openChat, userRole, setScreen }) => {
    const myJobs = orders.filter(o => o.driverId === DRIVER_ID && o.status !== 'Delivered');
    const availableJobs = orders.filter(o => o.status === 'Ready' && !o.driverId);
    const [activeTab, setActiveTab] = useState('jobs');

    const acceptJob = (orderId) => {
        updateStatus(orderId, 'On Way', { driver: "Kevin Omondi", driverId: DRIVER_ID, driverPhone: "0722 123 456" });
        showToast("Job Accepted! Head to vendor.");
        setActiveTab('jobs');
    };

    return (
        <div className="h-full flex flex-col bg-gray-100">
             <div className="bg-black text-white p-4 sticky top-0 z-10 shadow-md">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="font-bold text-xl">Delivery Dashboard</h1>
                        <p className="text-xs text-gray-400">Kevin Omondi • Online</p>
                    </div>
                    <button onClick={() => setScreen('login')} className="text-red-400 text-sm">Logout</button>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => setActiveTab('jobs')} className={`flex-1 pb-2 border-b-2 font-bold ${activeTab === 'jobs' ? 'border-green-500 text-green-400' : 'border-transparent text-gray-500'}`}>My Jobs ({myJobs.length})</button>
                    <button onClick={() => setActiveTab('available')} className={`flex-1 pb-2 border-b-2 font-bold ${activeTab === 'available' ? 'border-green-500 text-green-400' : 'border-transparent text-gray-500'}`}>New ({availableJobs.length})</button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeTab === 'available' && (
                    <>
                        {availableJobs.length === 0 && <p className="text-center text-gray-400 mt-10">No new orders nearby.</p>}
                        {availableJobs.map(order => (
                            <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500 animate-slide-in">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-bold text-lg text-gray-800">KSh {order.total}</span>
                                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-bold">Ready for Pickup</span>
                                </div>
                                <h3 className="font-bold text-gray-700 mb-1">Pick up from Ruth's Kitchen</h3>
                                <p className="text-sm text-gray-500 mb-4">Deliver to: {order.customer} (Westlands)</p>
                                <button onClick={() => acceptJob(order.id)} className="w-full py-3 bg-black text-white rounded-lg font-bold shadow hover:bg-gray-800">
                                    Accept Delivery
                                </button>
                            </div>
                        ))}
                    </>
                )}

                {activeTab === 'jobs' && (
                    <>
                        {myJobs.length === 0 && <p className="text-center text-gray-400 mt-10">You have no active deliveries.</p>}
                        {myJobs.map(order => (
                            <div key={order.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                                <div className="bg-blue-600 text-white p-4">
                                    <div className="flex justify-between">
                                        <span className="font-bold">{order.id}</span>
                                        <span className="bg-white/20 px-2 py-0.5 rounded text-xs">Active</span>
                                    </div>
                                    <h2 className="text-xl font-bold mt-2">To: {order.customer}</h2>
                                    <p className="text-sm opacity-80">From: Ruth's Kitchen</p>
                                </div>
                                
                                <div className="p-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <button onClick={() => openChat(order.id, 'customer')} className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:bg-gray-50">
                                            <MessageCircle size={16}/> Chat Customer
                                        </button>
                                        <button onClick={() => openChat(order.id, 'vendor')} className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:bg-gray-50">
                                            <MessageCircle size={16}/> Chat Vendor
                                        </button>
                                        <button className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:bg-gray-50 text-blue-600">
                                            <Phone size={16}/> Call
                                        </button>
                                        <button className="flex items-center justify-center gap-2 py-2 border rounded-lg hover:bg-gray-50 text-green-600">
                                            <Navigation size={16}/> Navigate
                                        </button>
                                    </div>

                                    <div className="pt-2 border-t">
                                        <button 
                                            onClick={() => updateStatus(order.id, 'Delivered')}
                                            className="w-full py-4 bg-green-500 text-white rounded-xl font-bold text-lg shadow hover:bg-green-600 flex items-center justify-center gap-2"
                                        >
                                            <CheckSquare /> Mark Delivered
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};

// ... VendorApp code ...
const VendorApp = ({ orders, updateStatus, showToast, openChat, userRole, setScreen, menuItems, addMenuItem, updateMenuItem, deleteMenuItem }) => {
    const myOrders = orders.filter(o => o.restId === VENDOR_ID && o.status !== 'Delivered');
    const [activeTab, setActiveTab] = useState('orders');
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ name: "", price: "", category: "Mains", desc: "" });
    const [aiLoading, setAiLoading] = useState(false);

    const handleSaveItem = () => {
        if (!formData.name || !formData.price) return;
        if (editingItem) {
            updateMenuItem(editingItem.id, { ...formData, price: parseInt(formData.price) });
            setEditingItem(null);
        } else {
            addMenuItem({ ...formData, price: parseInt(formData.price), desc: formData.desc || "New Item", inStock: true, restId: VENDOR_ID });
        }
        setFormData({ name: "", price: "", category: "Mains", desc: "" });
        setActiveTab('menu');
    };

    const handleAiDescription = async () => {
        if (!formData.name) {
            alert("Please enter an item name first.");
            return;
        }
        setAiLoading(true);
        const prompt = `Write a mouth-watering, short description (max 15 words) for a menu item named "${formData.name}" in the category "${formData.category}".`;
        const desc = await callGeminiAPI(prompt);
        if (desc) setFormData(prev => ({ ...prev, desc: desc.trim() }));
        setAiLoading(false);
    };

    const startEdit = (item) => {
        setEditingItem(item);
        setFormData({ name: item.name, price: item.price, category: item.category || "Mains", desc: item.desc });
        setActiveTab('menu_form');
    };

    return (
        <div className="h-full flex flex-col bg-gray-50">
            <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex justify-between items-center">
                <h1 className="font-bold text-xl text-gray-800">Ruth's Kitchen</h1>
                <button onClick={() => setScreen('login')} className="text-red-500 text-sm">Logout</button>
            </div>
            
            <div className="flex mt-0 border-b bg-white px-4">
                {['Orders', 'Menu'].map(tab => (
                    <button 
                        key={tab}
                        onClick={() => { setActiveTab(tab.toLowerCase()); setEditingItem(null); }}
                        className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab.includes(tab.toLowerCase()) ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeTab === 'orders' && (
                    <>
                    <h2 className="text-sm font-bold text-gray-500 uppercase">Active Orders ({myOrders.length})</h2>
                    {myOrders.length === 0 && <p className="text-center text-gray-400 mt-10">No active orders.</p>}
                    {myOrders.map(order => (
                        <div key={order.id} className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 ${order.status === 'Cancelled' ? 'opacity-50' : ''}`}>
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="font-bold text-lg">{order.id}</h3>
                                    <p className="text-xs text-gray-400">{order.time} • {order.items.length} Items</p>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-bold ${order.status === 'Ready' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {order.status}
                                </span>
                            </div>
                            
                            <div className="bg-gray-50 p-2 rounded mb-3 text-sm">
                                {order.items.map((i,idx) => <div key={idx}>{i.qty}x {i.name}</div>)}
                            </div>

                            {order.driver && (
                                <div className="flex items-center justify-between text-sm text-gray-600 mb-3 bg-blue-50 p-2 rounded">
                                    <span className="flex items-center gap-2"><Truck size={14}/> {order.driver}</span>
                                    <button onClick={() => openChat(order.id, 'driver')} className="text-blue-600 font-bold underline">Chat Delivery</button>
                                </div>
                            )}

                            {order.status === 'Pending' && (
                                <div className="flex gap-2">
                                    <button onClick={() => updateStatus(order.id, 'Cancelled')} className="flex-1 py-2 bg-red-100 text-red-600 rounded-lg font-bold">Reject</button>
                                    <button onClick={() => updateStatus(order.id, 'Preparing')} className="flex-1 py-2 bg-black text-white rounded-lg font-bold">Accept Order</button>
                                </div>
                            )}
                            {order.status === 'Preparing' && (
                                <button onClick={() => updateStatus(order.id, 'Ready')} className="w-full py-2 bg-green-600 text-white rounded-lg font-bold">Mark Ready for Pickup</button>
                            )}
                            {order.status === 'Ready' && (
                                <div className="text-center text-xs text-gray-400 italic">Waiting for delivery...</div>
                            )}
                            {order.status === 'On Way' && (
                                <div className="text-center text-xs text-green-600 font-bold">Delivery has picked up order</div>
                            )}
                        </div>
                    ))}
                    </>
                )}

                {(activeTab === 'menu' || activeTab === 'menu_form') && (
                    <div className="space-y-4">
                        {activeTab === 'menu_form' ? (
                            <div className="bg-white p-4 rounded-xl shadow-md border border-green-200 animate-fade-in">
                                <h3 className="font-bold mb-3 flex items-center gap-2">
                                    {editingItem ? <Edit2 size={18}/> : <Plus size={18}/>} 
                                    {editingItem ? "Edit Item" : "Add New Item"}
                                </h3>
                                <div className="space-y-3">
                                    <input 
                                        className="w-full border p-2 rounded bg-gray-50 focus:ring-1 focus:ring-green-500 outline-none" 
                                        placeholder="Item Name (e.g. Burger)" 
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                    />
                                    <div className="flex gap-2">
                                        <input 
                                            className="w-full border p-2 rounded bg-gray-50 focus:ring-1 focus:ring-green-500 outline-none" 
                                            placeholder="Price" 
                                            type="number"
                                            value={formData.price}
                                            onChange={e => setFormData({...formData, price: e.target.value})}
                                        />
                                        <select 
                                            className="w-full border p-2 rounded bg-gray-50 focus:ring-1 focus:ring-green-500 outline-none"
                                            value={formData.category}
                                            onChange={e => setFormData({...formData, category: e.target.value})}
                                        >
                                            {['Mains', 'Sides', 'Drinks', 'Burgers', 'Deals', 'Breakfast'].map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    
                                    <div className="relative">
                                        <input 
                                            className="w-full border p-2 pr-24 rounded bg-gray-50 focus:ring-1 focus:ring-green-500 outline-none" 
                                            placeholder="Description" 
                                            value={formData.desc}
                                            onChange={e => setFormData({...formData, desc: e.target.value})}
                                        />
                                        <button 
                                            onClick={handleAiDescription}
                                            disabled={aiLoading}
                                            className="absolute right-1 top-1 bottom-1 bg-purple-100 text-purple-700 text-xs font-bold px-2 rounded hover:bg-purple-200 flex items-center gap-1"
                                        >
                                            {aiLoading ? <Loader size={12} className="animate-spin"/> : <Sparkles size={12}/>} 
                                            AI Describe
                                        </button>
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <button onClick={() => setActiveTab('menu')} className="flex-1 py-2 text-gray-500 hover:bg-gray-100 rounded">Cancel</button>
                                        <button onClick={handleSaveItem} className="flex-1 bg-green-500 text-white py-2 rounded font-bold shadow hover:bg-green-600">Save Item</button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => { setEditingItem(null); setFormData({ name: "", price: "", category: "Mains", desc: "" }); setActiveTab('menu_form'); }}
                                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <Plus size={20} /> Add New Item
                            </button>
                        )}

                        {activeTab === 'menu' && menuItems.filter(i => i.restId === VENDOR_ID).map(item => (
                            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm flex justify-between items-center group hover:shadow-md transition-shadow">
                                <div>
                                    <div className="font-bold text-gray-800">{item.name}</div>
                                    <div className="text-sm text-gray-500">{item.category} • KSh {item.price}</div>
                                    <div className="text-xs text-gray-400 italic mt-1">{item.desc}</div>
                                    {!item.inStock && <div className="text-xs text-red-500 font-bold mt-1">Out of Stock</div>}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => updateMenuItem(item.id, { inStock: !item.inStock })}
                                        title={item.inStock ? "Mark Out of Stock" : "Mark In Stock"}
                                    >
                                        {item.inStock ? <CheckSquare size={28} className="text-green-500"/> : <Square size={28} className="text-gray-300"/>}
                                    </button>
                                    <button onClick={() => startEdit(item)} className="p-2 bg-gray-100 rounded-full text-blue-500 hover:bg-blue-100">
                                        <Edit2 size={16}/>
                                    </button>
                                    <button onClick={() => deleteMenuItem(item.id)} className="p-2 bg-gray-100 rounded-full text-red-500 hover:bg-red-100">
                                        <Trash2 size={16}/>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- MAIN APP ORCHESTRATOR ---
const CustomerAppWrapper = ({ orders, updateOrder, setScreen, openChat, showToast, confirmReceipt, balance, handleTopUp, restaurants, menuItems, addToCart, cart, placeOrder, userAddress, setUserAddress, updateCartItem, paymentMethod, setPaymentMethod, paymentDetails, setPaymentDetails, handleSmartTopUp }) => {
    const [screen, setInternalScreen] = useState('home');
    const [selectedRest, setSelectedRest] = useState(null);

    const navigate = (target, data = null) => {
        if (data) setSelectedRest(data);
        setInternalScreen(target);
    };

    return (
        <div className="h-full relative">
            {screen === 'home' && <HomeScreen navigate={navigate} restaurants={restaurants} onLogout={() => setScreen('login')} />}
            {screen === 'menu' && <MenuScreen navigate={navigate} restaurant={selectedRest} items={menuItems} cart={cart} addToCart={addToCart} showToast={showToast} />}
            {screen === 'search' && <SearchScreen navigate={navigate} menuItems={menuItems} restaurants={restaurants} />}
            {screen === 'checkout' && <CheckoutScreen navigate={navigate} cart={cart} placeOrder={placeOrder} balance={balance} onPaymentSuccess={(amt) => handleTopUp(-amt)} onTopUp={handleTopUp} userAddress={userAddress} setUserAddress={setUserAddress} updateCartItem={updateCartItem} showToast={showToast} paymentMethod={paymentMethod} paymentDetails={paymentDetails} setPaymentMethod={setPaymentMethod} setPaymentDetails={setPaymentDetails} handleSmartTopUp={handleSmartTopUp} />}
            {screen === 'orders' && <OrdersScreen navigate={navigate} orders={orders} openChat={openChat} confirmReceipt={confirmReceipt} />}
            {screen === 'profile' && <ProfileScreen navigate={navigate} balance={balance} onLogout={() => setScreen('login')} onTopUp={handleTopUp} userAddress={userAddress} setUserAddress={setUserAddress} paymentMethod={paymentMethod} setPaymentMethod={setPaymentMethod} paymentDetails={paymentDetails} setPaymentDetails={setPaymentDetails} handleSmartTopUp={handleSmartTopUp} />}
        </div>
    );
}

export default function App() {
  const [role, setRole] = useState(null);
  const [activeScreen, setActiveScreen] = useState('login');
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [menuItems, setMenuItems] = useState(INITIAL_MENU); 
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [toast, setToast] = useState(null);
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [cart, setCart] = useState([]);
  const [userAddress, setUserAddress] = useState("Nairobi, Westlands (Office 4B)");
  const [paymentMethod, setPaymentMethod] = useState("M-Pesa");
  const [paymentDetails, setPaymentDetails] = useState({ phone: "0722 123 456", cardNumber: "" });
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatConfig, setChatConfig] = useState(null); 

  const showToast = (msg) => {
      setToast(msg);
      setTimeout(() => setToast(null), 3000);
  };

  const addToCart = (item, restId) => {
    setCart(prev => {
      if (prev.length > 0 && prev[0].restId !== restId) {
        if (!window.confirm("Start a new basket? Adding items from a different restaurant will clear your current cart.")) return prev;
        return [{ ...item, qty: 1, restId }];
      }
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...item, qty: 1, restId }];
    });
  };

  const updateCartItem = (itemId, delta) => {
      setCart(prev => prev.map(item => {
          if (item.id === itemId) {
              return { ...item, qty: Math.max(0, item.qty + delta) };
          }
          return item;
      }).filter(item => item.qty > 0));
  };

  const updateOrderStatus = (id, status, extraData = {}) => {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status, ...extraData } : o));
      showToast(`Order updated to: ${status}`);
  };

  const placeOrder = (newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
      setCart([]);
      showToast("Order Placed Successfully!");
  };

  const addMenuItem = (newItem) => setMenuItems(prev => [...prev, { ...newItem, id: prev.length + 1000 }]);
  const updateMenuItem = (id, updates) => setMenuItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  const deleteMenuItem = (id) => setMenuItems(prev => prev.filter(item => item.id !== id));

  const handleSendChat = (orderId, messageObj) => {
      setChats(prev => ({
          ...prev,
          [orderId]: [...(prev[orderId] || []), messageObj]
      }));
  };

  const openChat = (orderId, partnerRole) => {
      const order = orders.find(o => o.id === orderId);
      let partnerName = "Chat";
      if (partnerRole === 'driver') partnerName = order.driver || "Delivery";
      if (partnerRole === 'vendor') partnerName = "Ruth's Kitchen";
      if (partnerRole === 'customer') partnerName = order.customer;

      setChatConfig({ orderId, role, partnerRole, partnerName });
      setIsChatOpen(true);
  };

  const handleTopUp = (amount = null) => {
    if (amount !== null && amount < 0) {
        setBalance(prev => prev + amount);
        return;
    }
    // This is for manual internal call, the UI now uses handleSmartTopUp
  };

  const handleSmartTopUp = () => {
      const amountStr = window.prompt("Enter top up amount (KSh):", "1000");
      if (amountStr && !isNaN(amountStr)) {
          const val = parseInt(amountStr);
          let msg = `Processing...`;
          if (paymentMethod === "M-Pesa") msg = `STK Push sent to ${paymentDetails.phone || "your number"}. Complete pin to top up.`;
          else if (paymentMethod === "Credit Card") msg = `Charging card ending in ${paymentDetails.cardNumber.slice(-4) || "XXXX"}...`;
          
          alert(msg); // Simulating external prompt
          setTimeout(() => {
              setBalance(prev => prev + val);
              showToast(`Success! Wallet topped up by KSh ${val.toLocaleString()}`);
          }, 1500);
      }
  };

  const handleLogin = (selectedRole) => {
      setRole(selectedRole);
      setActiveScreen('app');
  };

  const confirmReceipt = (id) => updateOrderStatus(id, 'Delivered');

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md h-[850px] bg-white rounded-[40px] overflow-hidden shadow-2xl border-8 border-gray-800 relative flex flex-col">
        {toast && <Toast message={toast} />}
        {isChatOpen && chatConfig && (
            <ChatModal 
                orderId={chatConfig.orderId}
                role={role}
                chats={chats}
                onSend={handleSendChat}
                onClose={() => setIsChatOpen(false)}
                partnerName={chatConfig.partnerName}
            />
        )}

        {activeScreen === 'login' ? (
             <LoginScreen onLogin={handleLogin} />
        ) : (
             <>
                {role === 'customer' && (
                    <CustomerAppWrapper 
                        orders={orders} 
                        updateOrder={updateOrderStatus} 
                        setScreen={setActiveScreen}
                        openChat={openChat}
                        showToast={showToast}
                        confirmReceipt={confirmReceipt}
                        balance={balance}
                        handleTopUp={handleTopUp}
                        restaurants={INITIAL_RESTAURANTS}
                        menuItems={menuItems}
                        addToCart={addToCart}
                        updateCartItem={updateCartItem}
                        cart={cart}
                        placeOrder={placeOrder}
                        userAddress={userAddress}
                        setUserAddress={setUserAddress}
                        paymentMethod={paymentMethod}
                        setPaymentMethod={setPaymentMethod}
                        paymentDetails={paymentDetails}
                        setPaymentDetails={setPaymentDetails}
                        handleSmartTopUp={handleSmartTopUp}
                    />
                )}
                {role === 'driver' && (
                    <DeliveryApp 
                        orders={orders} 
                        updateStatus={updateOrderStatus}
                        showToast={showToast}
                        openChat={openChat}
                        setScreen={setActiveScreen}
                        userRole={role}
                    />
                )}
                {role === 'vendor' && (
                    <VendorApp 
                        orders={orders} 
                        updateStatus={updateOrderStatus}
                        showToast={showToast}
                        openChat={openChat}
                        setScreen={setActiveScreen}
                        userRole={role}
                        menuItems={menuItems}
                        addMenuItem={addMenuItem}
                        updateMenuItem={updateMenuItem}
                        deleteMenuItem={deleteMenuItem}
                    />
                )}
             </>
        )}
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1/3 h-1.5 bg-black/20 rounded-full mb-2 pointer-events-none z-50"></div>
      </div>
    </div>
  );
}