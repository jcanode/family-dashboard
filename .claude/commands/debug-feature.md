# Debug Issue: $ARGUMENTS

Follow this debugging workflow:

1. **Reproduce the Issue**
   - Understand the exact steps to reproduce
   - Check browser console for errors
   - Check server logs for errors
   - Note the expected vs actual behavior

2. **Investigate**
   - Read relevant files (don't assume)
   - Check recent changes with git log
   - Review related components/services
   - Look for similar issues in codebase

3. **Hypothesize**
   - Form a theory about the root cause
   - Identify potential fixes
   - Consider edge cases

4. **Fix & Verify**
   - Implement fix
   - Add test case to prevent regression
   - Verify fix resolves issue
   - Check for side effects

5. **Document**
   - Add comments explaining the fix if complex
   - Update docs if behavior changed
   - Create commit with clear message

Use "think hard" for complex bugs.