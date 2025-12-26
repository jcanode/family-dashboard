# Feature Implementation Workflow

Please implement the feature: $ARGUMENTS

Follow this workflow:

## Phase 1: Planning
1. Review requirements in CLAUDE.md
2. Identify affected files and components
3. Determine if new dependencies are needed
4. Create an implementation plan

## Phase 2: Implementation
1. Create/update TypeScript interfaces and types
2. Implement backend API if needed:
   - Route handler
   - Service layer
   - Database operations
   - Validation
3. Implement frontend components:
   - Create component file
   - Implement UI with Tailwind CSS
   - Handle loading/error states
   - Ensure mobile responsiveness
4. Update state management if needed

## Phase 3: Testing
1. Write unit tests for services/utilities
2. Write component tests for UI
3. Run test suite
4. Manual testing in browser

## Phase 4: Documentation
1. Add JSDoc comments to new functions
2. Update README if needed
3. Update API documentation if endpoints added

## Phase 5: Quality Check
Before marking complete, verify:
- [ ] TypeScript compiles with no errors
- [ ] Tests pass
- [ ] ESLint shows no errors
- [ ] Code follows conventions in CLAUDE.md
- [ ] Mobile responsive (tested at 375px, 768px)
- [ ] Accessibility verified
- [ ] No console.log statements left
- [ ] Error handling is comprehensive

Use "think hard" for complex features.