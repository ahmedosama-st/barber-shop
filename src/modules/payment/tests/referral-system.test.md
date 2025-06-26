# Referral System Implementation Test

## Overview
This document outlines how to test the referral and bonus system implementation.

## Test Scenario

### 1. User Registration with Referral Code
```typescript
// When a new user registers with a referral code
const newUserRequest = {
  email: 'newuser@example.com',
  phoneNumber: '+1234567890',
  password: 'password123',
  referralCode: 'sure-ABC123' // Existing user's referral code
};

// The system should:
// - Create the new user
// - Set the referredBy relationship to the referring user
// - Generate a unique referral code for the new user
```

### 2. First Purchase Bonus
```typescript
// When the referred user makes their first purchase
const paymentRequest = {
  bookingId: 'booking-uuid',
  invoiceId: 'invoice-123',
  amount: 100.00
};

// The system should:
// - Process the payment normally
// - Check if this is the user's first purchase
// - Calculate referral bonus: amount * referralBonusPercentage
// - Convert to points: bonusAmount / pointsToMoneyConversionRate
// - Award points to the referring user
// - Create a points transaction with type 'ReferralBonus'
```

## Database Changes Made

### 1. User Entity
- Added `referredBy` ManyToOne relationship
- Added `referrals` OneToMany relationship

### 2. Points Transaction Enum
- Added `ReferralBonus` transaction type

### 3. User DTO
- Added `referredBy` property with internal group exposure

## Service Updates

### 1. User Service
- Modified `create` method to handle referral codes
- Validates referral code and sets referredBy relationship

### 2. Payment Service
- Added `handleReferralBonus` method
- Integrated referral bonus logic into payment success flow
- Checks for first purchase and awards bonus accordingly

### 3. Booking Service
- Updated `findById` to include `user.referredBy` relationship

## Settings Required

Ensure these settings exist in your settings table:
```typescript
{
  referralBonusPercentage: 0.10, // 10% bonus
  pointsToMoneyConversionRate: 1.0 // 1 point = 1 currency unit
}
```

## Testing Steps

1. **Create a referring user** with a referral code
2. **Register a new user** using the referring user's referral code
3. **Make a booking** for the new user
4. **Process payment** for the booking
5. **Verify** that the referring user received bonus points
6. **Check** that a points transaction with type 'ReferralBonus' was created

## Expected Results

- New user is created with `referredBy` pointing to the referring user
- On first purchase completion, referring user receives bonus points
- Points transaction is recorded with correct amount and type
- Subsequent purchases by the same user do not trigger additional referral bonuses