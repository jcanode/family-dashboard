# Code Review: $ARGUMENTS

Perform a comprehensive code review covering:

## 1. Code Quality
- [ ] Follows TypeScript best practices
- [ ] No `any` types (except when absolutely necessary)
- [ ] Functions are properly typed
- [ ] Code is DRY (no duplication)
- [ ] Clear, descriptive variable names
- [ ] Functions are focused and single-purpose
- [ ] Complex logic has explanatory comments

## 2. React Best Practices
- [ ] Functional components used
- [ ] Props properly typed
- [ ] No unnecessary re-renders
- [ ] useEffect dependencies correct
- [ ] No memory leaks (cleanup in useEffect)
- [ ] Proper event handler patterns
- [ ] Key props used correctly in lists

## 3. Security
- [ ] No hardcoded secrets or API keys
- [ ] Input validation present
- [ ] XSS prevention (no dangerouslySetInnerHTML without sanitization)
- [ ] API keys accessed only in backend
- [ ] SQL injection prevention (parameterized queries)

## 4. Performance
- [ ] No unnecessary API calls
- [ ] Proper caching strategy
- [ ] Large lists use virtualization if needed
- [ ] Images optimized and lazy-loaded
- [ ] Bundle size consideration

## 5. Accessibility
- [ ] Keyboard navigation works
- [ ] ARIA labels on interactive elements
- [ ] Color contrast meets WCAG AA
- [ ] Focus indicators visible
- [ ] Screen reader compatible

## 6. Error Handling
- [ ] Try-catch blocks where appropriate
- [ ] User-friendly error messages
- [ ] Errors logged properly
- [ ] Graceful degradation
- [ ] Loading states handled

## 7. Testing
- [ ] Critical paths have tests
- [ ] Edge cases covered
- [ ] Tests are meaningful (not just for coverage)
- [ ] Tests are maintainable

## 8. Mobile/Touch
- [ ] Responsive on mobile screens
- [ ] Touch targets at least 44x44px
- [ ] No hover-only interactions
- [ ] Works in portrait and landscape

Provide specific feedback with line numbers and suggestions for improvement.