# Collections System Implementation - TODO

## Steps

- [ ] 1. Define collection types (`src/modules/collections/types/`)
- [ ] 2. Define collection catalog constants (`src/modules/collections/constants/`)
- [ ] 3. Implement filter + sort utilities (`src/modules/collections/utils/`)
- [ ] 4. Implement Inventory service + search provider + errors (`src/modules/collections/services/`)
- [ ] 5. Build Zustand store wrapping the inventory service (`src/modules/collections/store/`)
- [ ] 6. Build `useCollections` hook (`src/modules/collections/hooks/`)
- [ ] 7. Build UI components (CollectionCard, CollectionCategorySection, CollectionsOverview, CollectionToolbar, CollectionEmptyState)
- [ ] 8. Build `CollectionsPage` and module routes + barrels
- [ ] 9. Wire Collections into `App.tsx` (sidebar nav + route + page title)
- [ ] 10. Run `npm run typecheck` to verify TypeScript compilation
- [ ] 11. Launch dev app to visually verify the collections page

## Requirements Coverage

- [x] Inventory service (`CollectionInventoryService` singleton)
- [x] Filtering (by category, rarity, unlock status)
- [x] Search (case-insensitive across name/description/tags)
- [x] Sorting (default / name / rarity / acquired)
- [x] Favorites (toggle + filter)
- [x] Future unlock support (`unlockDate`, `prerequisites`, `canUnlock()`, runtime registration)
- [x] Persistent storage (file-based via storage IPC bridge + zustand persist cache)

