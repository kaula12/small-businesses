# Small Business Manager - Architecture Documentation

## Overview

The Small Business Manager is a mobile-first application designed for Kenyan small businesses with global expansion potential. The app follows an offline-first architecture with automatic synchronization to ensure business continuity even with intermittent connectivity.

## Technology Stack

### Mobile Application
- **Framework**: React Native with Expo
- **Navigation**: React Navigation v6
- **UI Components**: React Native Paper (Material Design)
- **State Management**: React Context + Hooks
- **Local Database**: SQLite (expo-sqlite)
- **Offline Storage**: AsyncStorage + SQLite

### Backend & Database
- **Backend-as-a-Service**: Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime (for future sync improvements)
- **File Storage**: Supabase Storage (for receipts/images)

### Shared Libraries
- **Types & Utilities**: TypeScript shared package
- **Business Logic**: Shared constants and utilities
- **M-Pesa Integration**: SMS parsing utilities

## Architecture Patterns

### 1. Offline-First Design
- All user actions are stored locally first
- Background synchronization with conflict resolution
- Visual indicators for sync status
- Graceful degradation when offline

### 2. Service Layer Architecture
```
Screens → Services → Local Database ↔ Sync Engine ↔ Supabase
```

### 3. Data Flow
1. User performs action (e.g., creates sale)
2. Action stored in local SQLite database
3. Action queued for synchronization
4. Background sync pushes to Supabase
5. Conflict resolution if needed
6. UI updated with sync status

## Core Components

### Authentication Service (`authService`)
- Handles user signup/signin with Supabase Auth
- Manages user sessions and business profiles
- Stores authentication state locally

### POS Service (`posService`)
- Core business logic for sales, products, inventory
- Manages local database operations
- Handles stock level calculations
- Generates sales receipts

### Local Database (`localDB`)
- SQLite wrapper for offline data storage
- Mirrors server schema for offline operations
- Manages sync operation queue
- Handles data migrations

### Sync Engine (Future Implementation)
- Bidirectional synchronization with server
- Conflict resolution strategies
- Retry logic for failed operations
- Bandwidth-aware sync scheduling

## Database Schema

### Core Entities
- **Users**: User profiles and authentication
- **Businesses**: Business information and settings
- **Locations**: Business branches/locations
- **Products**: Product/service catalog
- **Sales**: Transaction records
- **Sale Items**: Line items for sales
- **Stock Levels**: Inventory quantities
- **Expenses**: Business expense tracking
- **Sync Operations**: Offline operation queue

### Key Relationships
- Users → Businesses (one-to-many)
- Businesses → Locations (one-to-many)
- Businesses → Products (one-to-many)
- Sales → Sale Items (one-to-many)
- Products → Stock Levels (one-to-many via locations)

## Security Considerations

### Data Protection
- Row Level Security (RLS) in Supabase
- JWT-based authentication
- Encrypted local storage for sensitive data
- HTTPS for all API communications

### Access Control
- Role-based permissions (owner, manager, cashier)
- Business-scoped data access
- User can only access their own business data

## Performance Optimizations

### Mobile App
- Lazy loading of screens
- Efficient list rendering with FlatList
- Image optimization and caching
- Minimal re-renders with React.memo

### Database
- Proper indexing on frequently queried fields
- Pagination for large datasets
- Efficient sync queries with timestamps
- Connection pooling via Supabase

## Kenyan Market Specific Features

### M-Pesa Integration
- SMS parsing for transaction notifications
- Daraja API integration (future)
- Payment method tracking and reconciliation

### Local Compliance
- KRA-ready VAT reports
- Kenyan Shilling (KES) as default currency
- County-based location selection
- Swahili language support (future)

## Scalability Considerations

### Horizontal Scaling
- Supabase handles database scaling automatically
- CDN for static assets via Supabase Storage
- Regional deployment options

### Data Growth
- Partitioning strategies for large businesses
- Archive old data to reduce active dataset
- Efficient sync algorithms for large datasets

## Development Workflow

### Project Structure
```
/
├── mobile/                 # React Native app
│   ├── src/
│   │   ├── screens/       # UI screens
│   │   ├── services/      # Business logic
│   │   ├── database/      # Local database
│   │   └── navigation/    # App navigation
├── shared/                # Shared TypeScript utilities
│   ├── src/
│   │   ├── types/        # Type definitions
│   │   ├── constants/    # App constants
│   │   └── utils/        # Utility functions
├── backend/               # Supabase configuration
│   └── supabase-schema.sql
└── docs/                  # Documentation
```

### Development Environment
1. Install dependencies: `npm run install-all`
2. Start mobile app: `npm run mobile`
3. Configure Supabase credentials in `.env`
4. Run database migrations in Supabase dashboard

## Future Enhancements

### Phase 1 (Next 3 months)
- Complete sync engine implementation
- M-Pesa Daraja API integration
- Receipt OCR functionality
- Basic reporting and analytics

### Phase 2 (3-6 months)
- Multi-branch support
- Advanced inventory management
- Customer credit management
- Business health scoring

### Phase 3 (6-12 months)
- AI-powered insights and forecasting
- Multi-currency support
- Advanced reporting and KRA integration
- Marketplace integrations

## Monitoring and Analytics

### Application Monitoring
- Crash reporting via Expo/Sentry
- Performance monitoring
- User analytics and engagement metrics

### Business Metrics
- Daily/Monthly Active Users
- Transaction volume and value
- Sync success rates
- Feature adoption rates

## Deployment Strategy

### Mobile App
- Expo Application Services (EAS) for builds
- Over-the-air updates for quick fixes
- Staged rollouts for major updates
- App Store and Google Play distribution

### Backend
- Supabase handles infrastructure automatically
- Environment-based configuration
- Automated backups and disaster recovery
- Global CDN for optimal performance

