# Create New Widget: $ARGUMENTS

Set up a complete new dashboard widget following project standards.

## Steps:

### 1. Backend Setup
server/src/
├── routes/
│   └── [widget-name].routes.ts
├── services/
│   └── [widget-name].service.ts
└── models/
└── [widget-name].model.ts

Create:
- API routes with proper validation
- Service layer with business logic
- Database model if needed
- Tests for routes and services

### 2. Frontend Setup
client/src/
├── components/
│   └── [widget-name]/
│       ├── [WidgetName].tsx
│       ├── [WidgetName].test.tsx
│       └── index.ts
├── hooks/
│   └── use[WidgetName]Data.ts
├── services/
│   └── [widget-name].service.ts
└── types/
└── [widget-name].types.ts

Create:
- Main widget component
- Custom hook for data fetching
- Service for API calls
- TypeScript types
- Component tests

### 3. Integration
- Add widget to dashboard layout
- Update navigation if needed
- Add to CLAUDE.md if special instructions needed

### 4. Documentation
- Add JSDoc comments
- Update README
- Document API endpoints

Follow all conventions in CLAUDE.md.
Use "think hard" for complex widgets.