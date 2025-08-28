# Portfolio Dashboard

A modern, responsive portfolio management dashboard built with React (frontend) and Node.js/Express (backend). Features real-time stock data, portfolio tracking, and comprehensive analytics.

## 🚀 Features

- **Real-time Portfolio Tracking**: Live updates of stock prices and portfolio performance
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Sector Analysis**: Group and analyze holdings by sector
- **Performance Metrics**: Track gains/losses, percentage changes, and total portfolio value
- **Error Handling**: Robust error boundaries and retry mechanisms
- **Loading States**: Smooth loading indicators and skeleton screens
- **Toast Notifications**: User-friendly feedback system

## 📁 Project Structure

```
portfolio-dashboard/
├── portfolio-frontend/     # React frontend application
├── portfolio-backend/      # Node.js/Express backend API
├── README.md              # This file
├── TECHNICAL_DOCUMENT.md  # Technical challenges and solutions
└── .gitignore            # Git ignore rules
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
```bash
cd portfolio-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```
PORT=5000
NODE_ENV=development
```

5. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd portfolio-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🚀 Deployment

### Netlify Deployment (Frontend)

1. **Build the frontend for production:**
```bash
cd portfolio-frontend
npm run build
```

2. **Deploy to Netlify:**

**Option A: Netlify CLI**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy from the frontend directory
cd portfolio-frontend
netlify deploy --prod --dir=dist
```

**Option B: Netlify Web Interface**
1. Go to [netlify.com](https://netlify.com) and sign in
2. Click "New site from Git"
3. Connect your GitHub repository
4. Set build settings:
   - Build command: `cd portfolio-frontend && npm run build`
   - Publish directory: `portfolio-frontend/dist`
5. Add environment variables in Netlify dashboard:
   - `VITE_API_BASE_URL`: Your backend API URL

### Backend Deployment Options

**Heroku:**
```bash
# From portfolio-backend directory
heroku create your-portfolio-api
git subtree push --prefix portfolio-backend heroku main
```

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy from backend directory
cd portfolio-backend
railway login
railway init
railway up
```

**Render:**
1. Connect your GitHub repository
2. Create a new Web Service
3. Set root directory to `portfolio-backend`
4. Build command: `npm install`
5. Start command: `npm start`

## 🔧 Development

### Available Scripts

**Frontend:**
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

**Backend:**
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Environment Variables

**Frontend (.env):**
```
VITE_API_BASE_URL=http://localhost:5000/api
```

**Backend (.env):**
```
PORT=5000
ALPHA_VANTAGE_API_KEY=your_api_key_here
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

## 🧪 Testing

Run tests for both frontend and backend:

```bash
# Frontend tests
cd portfolio-frontend
npm test

# Backend tests
cd portfolio-backend
npm test
```

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions, please open an issue on GitHub or contact the development team.