# 💍 Vowelle – Wedding Vendor Marketplace

**Making Wedding Planning Simpler, Smarter, and More Connected.**

## 🌸 About the Project

Planning a wedding involves finding and coordinating with multiple service providers, such as photographers, decorators, makeup artists, caterers, venues, and other wedding professionals.

However, discovering suitable vendors, comparing their services, exploring their work, checking availability, and managing bookings across different platforms can become time-consuming and confusing.

**Vowelle** is a web-based wedding vendor discovery and booking platform that aims to bring these activities together in one place.

It provides a common platform where customers can explore wedding service providers, discover their offerings, shortlist their favourites, and connect with vendors for their wedding requirements. At the same time, vendors can establish their online business presence, showcase their work, manage service packages, and handle customer bookings.

The platform also incorporates AI-powered visual search using the CLIP model to help users discover vendors through visual similarity.

Our goal is to make the wedding planning process more convenient by simplifying the connection between customers and wedding service providers.

## 🎯 Problem Statement

Finding the right wedding vendors often involves several challenges:

- **Scattered Information:** Wedding service providers and their details are spread across different platforms.
- **Difficult Discovery:** Finding vendors that match specific preferences and requirements can take considerable time.
- **Limited Service Visibility:** Customers may find it difficult to explore vendors' portfolios and compare their offerings.
- **Booking Coordination:** Managing communication and bookings with multiple vendors can become complicated.
- **Vendor Visibility:** Small and independent wedding businesses may find it difficult to showcase their services and reach potential customers.

Vowelle addresses these challenges by providing a centralized platform for wedding vendor discovery, service exploration, communication, and booking management.

## 💡 Our Solution

Vowelle brings customers and wedding vendors together through a single web application.

The platform provides separate experiences for customers and vendors:

**For Customers:**
- Discover wedding vendors across different service categories.
- Explore vendor profiles, portfolios, and packages.
- Shortlist vendors they are interested in.
- Book services and manage their bookings.
- Communicate with vendors through messaging.
- Share feedback through ratings and reviews.
- Use visual search to discover visually similar vendors.

**For Vendors:**
- Register and create a business profile.
- Showcase their services and portfolios.
- Add and manage service packages.
- Define their service areas.
- Manage customer bookings and availability.
- Communicate with customers.
- Build their online presence.

## 🔄 How Vowelle Works

1. **User Registration:** Customers and vendors create their respective accounts.
2. **Vendor Profile Setup:** Vendors add business information, service details, packages, images, and portfolios.
3. **Vendor Discovery:** Customers explore available wedding vendors and their services.
4. **Visual Discovery:** Customers can use image-based search to find visually similar vendors.
5. **Shortlisting:** Customers save vendors they are interested in.
6. **Communication:** Customers and vendors interact through the messaging feature.
7. **Booking Management:** Customers make booking requests, while vendors manage incoming bookings.
8. **Reviews and Feedback:** Customers can share their experiences through reviews and ratings.

## ✨ Key Features

### Customer Features
- Customer registration and login.
- Wedding vendor discovery.
- Vendor profiles and portfolio exploration.
- Service package viewing.
- Vendor shortlisting.
- Booking management.
- Customer-vendor messaging.
- Reviews and ratings.
- AI-powered visual vendor search.

### Vendor Features
- Vendor registration and login.
- Business profile management.
- Profile and cover image uploads.
- Portfolio management.
- Service package management.
- Service area management.
- Booking and availability management.
- Customer communication.

## 🤖 AI-Powered Visual Search

Vowelle incorporates the **CLIP (Contrastive Language–Image Pre-training)** model through PyTorch and Hugging Face Transformers.

CLIP enables image representations that can be compared to identify visual similarities.

This functionality is intended to help customers discover wedding vendors based on visual references, providing an additional way to explore services beyond conventional browsing.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Python, Flask |
| Database | SQLite, Flask-SQLAlchemy |
| Authentication | Flask-Bcrypt |
| Image Processing | Pillow, NumPy |
| AI / Visual Search | PyTorch, Hugging Face Transformers, CLIP |
| Deployment | Render |
| Version Control | Git, GitHub |

## 🌐 Live Demo

- **Frontend:** https://vowelle-frontend.onrender.com/
- **Backend API:** https://vowelle.onrender.com/

## 📁 Project Structure

```text
Vowelle/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── models.py
│   ├── requirements.txt
│   └── uploads/
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sahithi-Ancha/Vowelle.git
cd Vowelle
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Set your local Flask secret key:

```powershell
$env:SECRET_KEY="your-local-secret-key"
```

Run the backend:

```bash
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:5000
```

Run the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## 🚀 Deployment

Vowelle is deployed using Render:

- **Backend:** Flask Web Service.
- **Frontend:** React Static Site.
- **Communication:** Frontend connects to the backend using the configured API URL.

## 🔮 Future Enhancements

- Enhanced AI-powered vendor discovery and recommendations.
- Online payment integration.
- Advanced vendor filtering and comparison.
- Improved booking and availability management.
- Additional wedding planning tools.
- Performance and scalability improvements.



---

<p align="center">
  <strong>Vowelle – Making Every Wedding Connection Meaningful. 💍</strong>
</p>
