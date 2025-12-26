# Family Dashboard Project

## 🚨 CRITICAL RULES

1. **Always read files before editing** - Never make assumptions about code you haven't inspected
2. **Test after every feature** - Run tests and verify functionality before moving to next task
3. **Follow the plan** - Reference Plan.md and check off completed tasks
4. **Security first** - Never expose API keys in client code, always use environment variables
5. **Mobile-first** - All UI components must work on touchscreens with 44x44px minimum touch targets

## 🎯 PROJECT CONTEXT

### Project Description
A family dashboard web application that centralizes household information including weather, calendars, todos, grocery lists, and smart home controls. Designed for always-on display on wall-mounted tablets or touchscreen devices.

### Tech Stack
- **Frontend:** React 18+ with TypeScript, Tailwind CSS 3.4, Vite
- **Backend:** Node.js 20+, Express.js
- **Database:** SQLite for local persistence
- **APIs:** OpenWeatherMap, Google Calendar API, Amazon Alexa Smart Home API

### Architecture Pattern
- Single-page application (SPA) with REST API backend
- Component-based architecture with shared state management
- API aggregation layer in backend for external services
- Real-time updates via polling or WebSocket (TBD based on performance)

## 📁 PROJECT STRUCTURE
family-dashboard/
├── .claude/
│   ├── CLAUDE.md              # This file
│   ├── commands/              # Custom slash commands
│   └── rules/                 # Additional rule files
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   │   ├── weather/       # Weather widget components
│   │   │   ├── calendar/      # Calendar widget components
│   │   │   ├── todo/          # Todo list components
│   │   │   ├── grocery/       # Grocery list components
│   │   │   ├── smart-home/    # Alexa control components
│   │   │   └── common/        # Shared UI components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── contexts/          # React Context providers
│   │   ├── services/          # API client services
│   │   ├── types/             # TypeScript type definitions
│   │   ├── utils/             # Utility functions
│   │   └── App.tsx            # Root component
│   ├── public/                # Static assets
│   └── package.json
├── server/                    # Backend Express application
│   ├── src/
│   │   ├── routes/            # API route handlers
│   │   ├── services/          # Business logic & external API clients
│   │   ├── models/            # Database models
│   │   ├── middleware/        # Express middleware
│   │   ├── config/            # Configuration files
│   │   └── server.ts          # Server entry point
│   ├── tests/                 # Backend tests
│   └── package.json
├── shared/                    # Shared types and utilities
├── docker-compose.yml         # Docker setup for development
├── .env.example               # Environment variable template
└── README.md                  # Setup and usage instructions

## 💻 DEVELOPMENT COMMANDS

### Client Commands
```bash
cd client
npm install              # Install dependencies
npm run dev             # Start development server (port 5173)
npm run build           # Build for production
npm run preview         # Preview production build
npm run test            # Run tests with Vitest
npm run lint            # Run ESLint
npm run type-check      # TypeScript type checking
```

### Server Commands
```bash
cd server
npm install              # Install dependencies
npm run dev             # Start development server with nodemon (port 3000)
npm run build           # Compile TypeScript to JavaScript
npm run start           # Run compiled production server
npm run test            # Run tests with Jest
npm run lint            # Run ESLint
```

### Full Stack
```bash
docker-compose up       # Start entire stack with Docker
npm run dev:all         # Start both client and server (from root)
```

## 🎨 CODE CONVENTIONS

### TypeScript
- Use explicit types, avoid `any` except when absolutely necessary
- Define interfaces for all API responses and component props
- Use type exports for shared types between client/server
- Prefer `interface` over `type` for object shapes
- Use strict TypeScript configuration

### React
- **Components:** Functional components with TypeScript
- **Naming:** PascalCase for components, camelCase for functions/variables
- **Props:** Always type component props with TypeScript interfaces
- **State:** Use `useState` for local state, Context for shared state
- **Effects:** Use `useEffect` sparingly, prefer derived state when possible
- **Custom Hooks:** Prefix with `use` (e.g., `useWeatherData`)
- **File Structure:** One component per file, co-locate tests

### Styling
- Use Tailwind CSS utility classes
- Create custom components for repeated patterns
- Mobile-first responsive design (breakpoints: sm, md, lg, xl, 2xl)
- Dark mode support using Tailwind's dark mode utilities
- Touch-friendly sizing: minimum 44x44px for interactive elements

### API & Backend
- **Route Structure:** RESTful conventions (GET, POST, PUT, DELETE)
- **Error Handling:** Always use try-catch, return consistent error format
- **Validation:** Validate all inputs with Zod or similar
- **Authentication:** Store tokens securely, never in localStorage for sensitive data
- **Rate Limiting:** Implement rate limiting for all external API calls
- **Logging:** Use structured logging (Winston or Pino)

### Testing
- **Unit Tests:** Test individual functions and hooks
- **Component Tests:** Use React Testing Library, test user interactions
- **Integration Tests:** Test API routes with supertest
- **Test Coverage:** Aim for 70%+ coverage on critical paths
- **Test File Location:** Co-locate with source files (`Component.test.tsx`)

### Git Workflow
- **Branches:** `main` (production), `develop` (development), `feature/*`, `fix/*`
- **Commits:** Follow Conventional Commits (feat, fix, docs, style, refactor, test, chore)
- **Commit Messages:** Clear, concise, imperative mood ("Add weather widget" not "Added weather widget")

## 🔧 FILE BOUNDARIES

### Can Read Freely
- All files in `client/src/`
- All files in `server/src/`
- All files in `shared/`
- Configuration files (`package.json`, `tsconfig.json`, `vite.config.ts`, etc.)
- Documentation files (`.md`)

### Read With Caution
- `node_modules/` - Only read package source if absolutely necessary
- `.env` - Read only to understand required variables, never log or expose values

### Do Not Read
- `.env.local` - User-specific secrets
- `dist/` or `build/` - Generated files
- `.git/` - Git internals

## 🔐 SECURITY GUIDELINES

1. **Environment Variables:**
   - All API keys must be in `.env` files
   - Never commit `.env` files (use `.env.example` as template)
   - Access environment variables only in server code
   - Use environment variable validation on server startup

2. **API Keys:**
   - OpenWeatherMap API key: `WEATHER_API_KEY`
   - Google Calendar credentials: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - Alexa API credentials: `ALEXA_CLIENT_ID`, `ALEXA_CLIENT_SECRET`

3. **Authentication:**
   - OAuth 2.0 for Google Calendar
   - OAuth for Alexa account linking
   - Session tokens with 24-hour expiration
   - HTTPS required for all external API calls

4. **Data Storage:**
   - Never store plaintext passwords
   - Encrypt sensitive configuration data in database
   - Use prepared statements for SQL to prevent injection

## 🔄 DEVELOPMENT WORKFLOW

### Starting a New Feature
1. Use **Plan Mode**: Start with `think` or `think hard` to create implementation plan
2. Review the plan before execution
3. Execute incrementally, testing after each major change
4. Run linters and tests before committing
5. Use `/clear` when starting unrelated features to keep context clean

### Feature Implementation Pattern

Define types/interfaces first
Create API endpoint (if needed)
Write service layer for data fetching/manipulation
Build React components
Add tests
Update documentation


### Testing Workflow
- Write tests alongside features (TDD when possible)
- Run `npm run test` before committing
- Check test coverage: `npm run test:coverage`
- Test in browser at different screen sizes

### Code Review Checklist
Before marking any task complete, verify:
- [ ] Code follows TypeScript and React conventions above
- [ ] No console.logs or debugger statements left in code
- [ ] Error handling is comprehensive
- [ ] Loading and empty states are handled
- [ ] Mobile responsive and touch-friendly
- [ ] Accessibility: keyboard navigation, ARIA labels, color contrast
- [ ] Tests written and passing
- [ ] No linting errors or TypeScript errors
- [ ] Environment variables properly used
- [ ] No API keys or secrets in code

## 🧪 TESTING REQUIREMENTS

### Unit Tests Required For
- Utility functions
- Custom hooks
- Service layer functions (API clients, data transformers)
- Business logic

### Component Tests Required For
- All interactive components
- Form components
- Data display components with multiple states (loading, error, success)

### Integration Tests Required For
- All API endpoints
- Authentication flows
- Complete feature workflows (e.g., adding a todo item from UI to database)

### Test Quality Standards
- Tests should be deterministic (no flaky tests)
- Use meaningful test descriptions
- Test both happy path and error cases
- Mock external API calls
- Don't test implementation details, test behavior

## 🌐 API INTEGRATION GUIDELINES

### Weather API (OpenWeatherMap)
- Endpoint: Current weather and 5-day forecast
- Rate Limit: 60 calls/minute (free tier)
- Cache Strategy: Cache for 30 minutes
- Error Handling: Display cached data if API fails

### Google Calendar API
- Authentication: OAuth 2.0 with offline access
- Scopes: `calendar.readonly` and `calendar.events` (if editing)
- Sync Frequency: Every 15 minutes + webhook notifications if available
- Multi-Account: Support up to 5 calendar accounts per family
- Error Handling: Show "Sync failed" indicator, retry automatically

### Alexa Smart Home API
- Authentication: OAuth with account linking
- Device Discovery: Cache device list, refresh on user request
- Command Latency: Target <2 seconds for control commands
- Error Handling: Show clear error messages for offline devices

### Grocery List
- Storage: Local SQLite database
- Features: Add, edit, delete items; mark as purchased; categories
- Sync: Real-time updates via WebSocket or 5-second polling
- Meal Planning: Weekly view, drag-and-drop interface

## 🎯 QUALITY CHECKLIST

Before completing any feature, verify:

### Functionality
- [ ] Feature works as specified
- [ ] All edge cases handled
- [ ] Error states display helpful messages
- [ ] Loading states provide feedback

### Performance
- [ ] No unnecessary re-renders
- [ ] API calls are debounced/throttled where appropriate
- [ ] Large lists use virtualization if needed
- [ ] Images are optimized and lazy-loaded

### Accessibility
- [ ] Keyboard navigation works
- [ ] Screen reader compatible (ARIA labels)
- [ ] Color contrast meets WCAG AA standards
- [ ] Focus indicators visible

### Mobile/Touch
- [ ] Works on screens down to 320px width
- [ ] Touch targets minimum 44x44px
- [ ] No hover-only interactions
- [ ] Orientation changes handled

### Security
- [ ] No sensitive data in console.log
- [ ] API keys not exposed
- [ ] Input sanitization
- [ ] XSS prevention

### Code Quality
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] Tests pass
- [ ] Code reviewed (self or peer)

## 📊 PERFORMANCE TARGETS

- **Initial Load:** <3 seconds on broadband
- **API Response:** <500ms for server responses
- **Smart Home Control:** <2 seconds for command execution
- **Calendar Sync:** <15 seconds for full sync
- **Bundle Size:** Frontend bundle <500KB gzipped
- **Lighthouse Score:** >90 for Performance, Accessibility, Best Practices

## 🐛 DEBUGGING TIPS

### Common Issues
1. **API failures:** Check `.env` file has correct keys, check API rate limits
2. **CORS errors:** Ensure backend CORS middleware properly configured
3. **React state not updating:** Check if state mutation instead of immutable update
4. **TypeScript errors:** Check type definitions match actual API responses
5. **Build failures:** Clear `node_modules` and reinstall, check for version conflicts

### Debugging Tools
- React DevTools for component inspection
- Browser DevTools Network tab for API debugging
- VS Code debugger for backend Node.js debugging
- `console.log` with clear labels (remove before committing)

## 📝 DOCUMENTATION REQUIREMENTS

Every new feature should include:
1. **Code Comments:** Complex logic should have explanatory comments
2. **JSDoc Comments:** For all exported functions and components
3. **README Updates:** Update relevant sections in README.md
4. **API Documentation:** Document new endpoints in API.md (create if needed)
5. **Type Definitions:** All types documented with TSDoc comments

## 🚀 DEPLOYMENT NOTES

### Environment Setup
- Production requires SSL certificate
- Environment variables must be set in production environment
- Database migrations must run before deploying new version
- Build frontend before deploying (`npm run build` in client/)

### Pre-Deployment Checklist
- [ ] All tests passing
- [ ] No console errors in production build
- [ ] Environment variables configured
- [ ] Database backed up
- [ ] SSL certificate valid
- [ ] Performance tested
- [ ] Security scan completed

## 🎓 LEARNING RESOURCES

- React Docs: https://react.dev
- TypeScript Docs: https://www.typescriptlang.org/docs
- Tailwind CSS: https://tailwindcss.com/docs
- Express.js: https://expressjs.com
- Google Calendar API: https://developers.google.com/calendar
- Alexa Smart Home API: https://developer.amazon.com/alexa/smart-home

## 💡 HELPFUL PATTERNS

### Custom Hook Pattern
```typescript
// useWeatherData.ts
export function useWeatherData(location: string) {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    // Fetch weather data
  }, [location]);
  
  return { data, loading, error, refetch };
}
```

### API Service Pattern
```typescript
// weatherService.ts
export class WeatherService {
  async getCurrentWeather(location: string): Promise<WeatherData> {
    // Implementation with error handling
  }
  
  async getForecast(location: string): Promise<ForecastData> {
    // Implementation with caching
  }
}
```

### Component Pattern
```typescript
// WeatherWidget.tsx
interface WeatherWidgetProps {
  location: string;
  className?: string;
}

export function WeatherWidget({ location, className }: WeatherWidgetProps) {
  const { data, loading, error } = useWeatherData(location);
  
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;
  if (!data) return null;
  
  return (
    <div className={cn("weather-widget", className)}>
      {/* Widget content */}
    </div>
  );
}
```

## 🔄 ITERATION GUIDELINES

Claude Code works best with iteration:
1. **First Pass:** Get the core functionality working
2. **Second Pass:** Improve error handling and edge cases
3. **Third Pass:** Polish UI/UX, optimize performance
4. **Final Pass:** Add tests and documentation

Don't try to make everything perfect on the first iteration. Build incrementally!

## ⚠️ KNOWN LIMITATIONS

- OpenWeatherMap free tier has 60 calls/minute limit - implement caching
- Google Calendar API has quota limits - be mindful of sync frequency
- SQLite has limited concurrency - consider PostgreSQL for multi-user scenarios
- Alexa API requires account linking which adds setup complexity

## 📞 SUPPORT & FEEDBACK

When something isn't working:
1. Check the debugging tips above
2. Review error messages carefully
3. Search existing issues/documentation
4. Ask for clarification with specific error messages and context

---

**Remember:** 
- Plan before you code (use Plan Mode)
- Test incrementally
- Clear context (`/clear`) when switching tasks
- Read files before editing
- Follow the checklist before marking tasks complete