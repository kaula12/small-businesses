# Small Business Manager

An all-in-one mobile business management app designed for Kenyan small businesses with global expansion potential.

## 🚀 Features

- **Quick Sales Recording** - Record sales in under 45 seconds
- **Offline-First** - Works without internet, syncs when connected
- **M-Pesa Integration** - SMS parsing and payment tracking
- **Inventory Management** - Track stock levels and get low-stock alerts
- **KRA-Ready Reports** - Generate tax-compliant reports and exports
- **Multi-User Support** - Owner, manager, and cashier roles
- **Business Health Insights** - Simple forecasting and recommendations

## 🏗️ Architecture

- **Mobile**: React Native with Expo
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Offline Storage**: SQLite with automatic sync
- **UI**: React Native Paper (Material Design)

## 📱 Target Users

- **Shop Owners**: Retail stores, hardware shops, pharmacies
- **Service Providers**: Salons, mechanics, repair services
- **Food Businesses**: Restaurants, food stalls, catering
- **Freelancers**: Consultants, professionals, service providers

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+
- Expo CLI
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/kaula12/small-businesses.git
   cd small-businesses
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure Supabase**
   - Create a new Supabase project
   - Run the SQL schema from `backend/supabase-schema.sql`
   - Copy your Supabase URL and anon key to `mobile/.env`:
     ```
     EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
     EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```

4. **Start the development server**
   ```bash
   npm run mobile
   ```

## 📊 Project Structure

```
/
├── mobile/                 # React Native app with Expo
│   ├── src/
│   │   ├── screens/       # UI screens
│   │   ├── services/      # Business logic services
│   │   ├── database/      # Local SQLite database
│   │   ├── navigation/    # App navigation
│   │   └── contexts/      # React contexts
├── shared/                # Shared TypeScript utilities
│   ├── src/
│   │   ├── types/        # Type definitions
│   │   ├── constants/    # App constants
│   │   └── utils/        # Utility functions (M-Pesa parsing, etc.)
├── backend/               # Supabase configuration
│   └── supabase-schema.sql # Database schema
└── docs/                  # Documentation
    └── ARCHITECTURE.md    # Detailed architecture docs
```

## 🎯 Key Features Implementation Status

### ✅ Completed (MVP)
- [x] User authentication and business onboarding
- [x] Product catalog management
- [x] Quick sales recording with offline support
- [x] Local SQLite database with sync queue
- [x] Dashboard with business metrics
- [x] Industry-specific product templates
- [x] Basic inventory tracking

### 🚧 In Progress
- [ ] Complete offline sync engine
- [ ] M-Pesa SMS parsing integration
- [ ] Receipt OCR for expense tracking
- [ ] Comprehensive reporting system

### 📋 Planned (v1)
- [ ] Daraja API integration for M-Pesa
- [ ] Customer credit management
- [ ] Multi-branch support
- [ ] KRA VAT report generation
- [ ] Business health scoring
- [ ] Advanced forecasting

## 🌍 Kenyan Market Focus

### Local Integrations
- **M-Pesa**: SMS parsing and Daraja API integration
- **KRA Compliance**: VAT-ready reports and tax calculations
- **Local Currency**: Kenyan Shilling (KES) support
- **Counties**: Kenya county selection for location setup

### Business Templates
Pre-configured product catalogs for common Kenyan businesses:
- Retail shops (groceries, general stores)
- Hardware stores (building materials, tools)
- Salons and beauty services
- Food businesses (restaurants, food stalls)
- Service providers (repair, consultation)

## 📈 Performance Targets (from PRD)

- **Quick Sale Time**: < 45 seconds target
- **Local Actions**: < 500ms response time
- **Sync Success**: 99%+ reliability
- **Offline Support**: Full functionality without internet
- **M-Pesa Parsing**: 85%+ accuracy on Kenyan SMS formats

## 🔒 Security & Privacy

- Row Level Security (RLS) in Supabase
- JWT-based authentication
- Encrypted local storage for sensitive data
- Business-scoped data access
- GDPR and local privacy law compliance

## 🚀 Deployment

### Mobile App
- Expo Application Services (EAS) for builds
- Over-the-air updates for quick fixes
- App Store and Google Play distribution

### Backend
- Supabase handles all infrastructure
- Automatic scaling and backups
- Global CDN for optimal performance

## 📖 Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [API Documentation](docs/API.md) (coming soon)
- [Deployment Guide](docs/DEPLOYMENT.md) (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Marcus Kaula** - [kaulamarcus1@gmail.com](mailto:kaulamarcus1@gmail.com)

Built with ❤️ for Kenyan small businesses
