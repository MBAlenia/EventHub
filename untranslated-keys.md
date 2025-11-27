# Untranslated Keys in EventHub

This document tracks untranslated keys that were identified in the EventHub application.

## Profile Edit Keys

The following `profileEdit` keys were missing from the translation files and have been added:

1. `profileEdit.title`
2. `profileEdit.personalInfo`
3. `profileEdit.name`
4. `profileEdit.email`
5. `profileEdit.phone`
6. `profileEdit.joinDate`
7. `profileEdit.location`
8. `profileEdit.site`
9. `profileEdit.professionalInfo`
10. `profileEdit.department`
11. `profileEdit.position`
12. `profileEdit.budget`
13. `profileEdit.visibility`
14. `profileEdit.contactSharing`
15. `profileEdit.participation`
16. `profileEdit.participationHistory`
17. `profileEdit.cancel`
18. `profileEdit.save`
19. `profileEdit.saving`

## Status

- ✅ English: All keys present
- ✅ Portuguese: All keys added
- ⚠️ French: Some keys present but tool had issues adding the rest

## Issues Encountered

1. The French translation file appears to have duplicate sections, which caused issues with the search_replace tool
2. Some keys were already present in the French file but not all of them

## Recommendations

1. Manually verify and add any missing profileEdit keys to the French translation file
2. Check for and remove duplicate sections in the French translation file
3. Review other components for additional untranslated keys