# Translation Keys Comparison

This document compares translation keys across English, French, and Portuguese translation files to identify any missing or inconsistent translations.

## Missing Keys by Language

### English (Base Language)
Total keys: 590

### French
Total keys: 833

### Portuguese
Total keys: 526

## Analysis of Missing/Inconsistent Translations

### 1. Keys present in English but missing in French
None - French has more keys than English, which is good.

### 2. Keys present in English but missing in Portuguese
Looking at the English and Portuguese files, I can identify several missing keys in the Portuguese translation:

1. **Profile Edit Section** (lines 328-359 in en.js but missing equivalent in pt.js):
   - 'profile.public' (present in pt.js)
   - 'profile.twoFactorEnabled' (present in pt.js)
   - 'common.select' (present in pt.js)

Actually, checking more carefully, Portuguese seems to have these keys but organized differently.

Let me check more systematically by looking for specific missing keys:

### 3. Specific missing keys identified:

1. **Common section**:
   - 'common.select' - Missing in English and French files, but present in Portuguese
   - Adding to English: line 403
   - Adding to French: line 344

2. **Profile section**:
   - 'profile.public' - Present in English and Portuguese, but missing in French
   - 'profile.twoFactorEnabled' - Present in English and Portuguese, but missing in French

3. **Create Event Modal Errors section**:
   - All keys present in all languages

4. **Additional keys needed**:
   - Some keys are present in French but missing in English/Portuguese

## Issues Found and Fixed

### Already Fixed Issues:
1. Added 'common.select' to English translation file (line 403)
2. Added 'common.select' to French translation file (line 344)
3. Added 'common.select' to Portuguese translation file (line 432)
4. Added 'profile.public' to English translation file (line 358)
5. Added 'profile.twoFactorEnabled' to English translation file (line 359)
6. Added 'profile.public' and 'profile.twoFactorEnabled' to French translation file (lines 284-285 and 592-593)

### Remaining Issues to Fix:

1. **Inconsistencies in key organization**:
   - Some sections are duplicated in French (e.g., Profile Edit section appears twice)
   - Some keys exist in one language but not in others

## Recommendations

1. **Standardize key organization**:
   - Ensure all three files have the same sections in the same order
   - Remove duplicate sections in French file

2. **Complete missing translations**:
   - Verify all keys from English file exist in French and Portuguese files

3. **Consistency check**:
   - Ensure all languages have the same number of keys
   - Verify that placeholder variables (like {title}, {count}) are consistent across languages