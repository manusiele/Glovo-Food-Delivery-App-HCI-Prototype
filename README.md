# Glovo Food Delivery App - HCI Prototype 

A comprehensive food delivery platform prototype built with React, featuring three distinct user roles: Customer, Vendor, and Delivery Driver.

## Features

### Customer Interface
- Browse restaurants and stores by category (Food, Drinks, Pharmacy, Grocery)
- Search for items with standard and AI-powered search
- Add items to cart and place orders
- Track order status in real-time
- Chat with delivery drivers
- Manage delivery address and payment methods
- Wallet system for payments

### Vendor Interface (Ruth's Kitchen)
- View and manage incoming orders
- Accept, prepare, and mark orders ready for pickup
- Manage menu items (add, edit, delete, stock status)
- AI-powered menu item description generator
- Chat with delivery drivers

### Delivery Driver Interface
- View available delivery jobs
- Accept and manage active deliveries
- Chat with customers and vendors
- Mark orders as delivered

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icon library
- **Gemini API** - AI-powered features

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

To get a Gemini API key:
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy it to your `.env` file

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

### 5. Preview Production Build

```bash
npm run preview
```

## Usage

### Login Roles

The app has three login options:

1. **Customer (Mary)** - Browse and order food
2. **Vendor (Ruth)** - Manage Ruth's Kitchen restaurant
3. **Delivery (Kevin)** - Handle deliveries

### Test Scenarios

1. **Place an Order**
   - Login as Customer
   - Browse restaurants
   - Add items to cart
   - Checkout and pay

2. **Manage Orders**
   - Login as Vendor
   - Accept incoming orders
   - Mark orders as ready

3. **Deliver Orders**
   - Login as Driver
   - Accept available jobs
   - Mark as delivered

## Project Structure

```
glovo-hci-prototype/
├── src/
│   ├── App.jsx          # All UI + logic for customer/vendor/driver flows
│   ├── main.jsx         # React entry point
│   └── index.css        # Tailwind directives + global styles
├── public/              # Static assets served by Vite
├── index.html           # Root HTML shell
├── package.json         # Scripts and dependencies
├── package-lock.json    # Locked dependency tree
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── postcss.config.js    # PostCSS setup for Tailwind
└── .env                 # Local environment variables (create this)
```

## Troubleshooting

### npm install fails
- Make sure you have Node.js 16+ installed
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

### Development server won't start
- Check if port 5173 is already in use
- Try `npm run dev -- --port 3000` to use a different port

### Styles not loading
- Make sure Tailwind CSS is properly configured
- Check that `src/index.css` contains the Tailwind directives
- Clear browser cache and restart dev server

### AI features not working
- Verify your Gemini API key is set in `.env`
- Make sure the environment variable starts with `VITE_`
- Restart the development server after adding the `.env` file

## License

This is a prototype for educational purposes (HCI Assignment).

