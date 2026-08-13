# Database Migration: RLS Policy Security Fixes

## 📋 Overview

This migration fixes **3 critical security issues** in your Row Level Security (RLS) policies:

1. **Itineraries**: Any authenticated user could update/delete any itinerary
2. **Storage**: Any authenticated user could delete/update any image
3. **Profiles**: Complex UPDATE policy logic

## 🚀 Quick Start

### Step 1: Run the Migration

1. Open your Supabase Dashboard
2. Go to **SQL Editor**
3. Copy and paste the contents of `fix_rls_policies.sql`
4. Click **Run**

### Step 2: Verify Migration

Run these queries to verify:

```sql
-- Check user_id column was added
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'itineraries' AND column_name = 'user_id';

-- List all policies
SELECT tablename, policyname, cmd FROM pg_policies 
WHERE tablename IN ('itineraries', 'profiles') 
   OR (schemaname = 'storage' AND tablename = 'objects');
```

### Step 3: Update Existing Data (Optional)

If you have existing itineraries, assign them to a user:

```sql
-- Option A: Assign all to a specific admin
UPDATE itineraries 
SET user_id = (SELECT id FROM auth.users WHERE email = 'admin@example.com')
WHERE user_id IS NULL;

-- Option B: Leave NULL (if you want public itineraries)
-- No action needed
```

## 📁 Files Included

| File | Purpose |
|------|---------|
| `fix_rls_policies.sql` | Main migration script (run this) |
| `rollback_rls_fixes.sql` | Rollback script (if you need to revert) |
| `README.md` | This file |

## ✅ What Gets Fixed

### 1. Itineraries Table
- ✅ Adds `user_id` column for ownership tracking
- ✅ Users can only update/delete their own itineraries
- ✅ Admins can update/delete any itinerary
- ✅ Creates index for performance

### 2. Storage Policies
- ✅ Users can only delete/update their own images
- ✅ Admins can delete/update any image
- ✅ Requires `owner` metadata when uploading

### 3. Profiles Table
- ✅ Simplified UPDATE policy logic
- ✅ Added trigger to prevent role changes
- ✅ Cleaner, more maintainable code

## 🔧 Code Changes Made

The following files have been updated to work with the new policies:

1. **`src/types/itinerary.ts`**
   - Added `user_id` field to `ItineraryRow` interface

2. **`src/services/itineraryService.ts`**
   - Updated `createItinerary()` to set `user_id` automatically

3. **`src/services/imageUploadService.ts`**
   - Updated `uploadImage()` to include `owner` metadata

## 🧪 Testing

After migration, test these scenarios:

### Itineraries
- [ ] Create itinerary → Should set `user_id` automatically
- [ ] Update own itinerary → Should succeed
- [ ] Update other's itinerary → Should fail with permission error
- [ ] Admin update any → Should succeed

### Storage
- [ ] Upload image → Should include owner metadata
- [ ] Delete own image → Should succeed
- [ ] Delete other's image → Should fail with permission error
- [ ] Admin delete any → Should succeed

### Profiles
- [ ] Update own profile → Should succeed
- [ ] Try to change role → Should fail (trigger prevents it)
- [ ] Update other's profile → Should fail

## ⚠️ Important Notes

1. **Existing Records**: Existing itineraries will have `user_id = NULL` until you assign them
2. **Existing Images**: Old images won't have owner metadata - they can only be deleted by admins
3. **Backward Compatibility**: The migration is idempotent (safe to run multiple times)

## 🔄 Rollback

If you need to revert the changes:

1. Run `rollback_rls_fixes.sql` in Supabase SQL Editor
2. Revert code changes in:
   - `src/services/itineraryService.ts`
   - `src/services/imageUploadService.ts`
   - `src/types/itinerary.ts`

## 📚 Related Documentation

- [RLS Policy Analysis](../RLS_POLICY_ANALYSIS.md) - Detailed analysis of issues
- [Code Updates Required](../CODE_UPDATES_REQUIRED.md) - Step-by-step code changes

## 🆘 Troubleshooting

### Error: "new row violates row-level security policy"

**Solution**: Ensure user is authenticated and `user_id` is set when creating itineraries

### Error: "permission denied for table"

**Solution**: Check that RLS policies are correctly applied and user has proper permissions

### Images Upload Fails

**Solution**: Ensure `owner` metadata is included in upload call (already fixed in code)

## 📞 Support

If you encounter issues:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review the migration script comments
3. Verify policies in Supabase Dashboard → Authentication → Policies

---

**Migration Created**: $(date)
**Status**: ✅ Ready to Deploy
