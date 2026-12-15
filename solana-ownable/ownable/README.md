# Ownable for Anchor

This Rust library gives Solana programs that use the Anchor framework a secure, two-step transfer of ownership. It follows patterns similar to the `Ownable2Step` contract of OpenZeppelin, and it uses the account system of Anchor.

## Features

- A two-step transfer of ownership, which prevents accidental transfers.
- The owner can renounce ownership.
- The current owner or the pending owner can cancel a transfer.
- Anchor tests in `../test-program` for each instruction (see [Run the tests](#run-the-tests)).
- The ownership data adds only 66 bytes to an account.
- A derive macro, `Ownable`, generates the account structs for the ownership instructions.

## Installation

The `ownable` crate is not published, so this section has no dependency line for your program's `Cargo.toml`:

```toml
[dependencies]
# TODO: crate not yet published
```

## Usage

1. Add the `Ownable` derive macro to your account struct. Include a field with the name `ownership`:

```rust
use ownable::*;

#[account]
#[derive(Ownable)]
pub struct MyAccount {
    pub ownership: Ownership,  // Must be named "ownership"
    // ... other fields
}
```

2. Implement the required instruction handlers in your program:

```rust
#[program]
pub mod my_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        // Initialize ownership with the authority's public key
        ctx.accounts.state.ownership = Ownership::new(ctx.accounts.authority.key())?;
        Ok(())
    }

    pub fn transfer_ownership(
        ctx: Context<MyAccountTransferOwnership>,
        new_owner: Pubkey,
    ) -> Result<()> {
        MyAccount::transfer_ownership(ctx, new_owner)
    }

    pub fn accept_ownership(ctx: Context<MyAccountAcceptOwnership>) -> Result<()> {
        MyAccount::accept_ownership(ctx)
    }

    pub fn renounce_ownership(ctx: Context<MyAccountRenounceOwnership>) -> Result<()> {
        MyAccount::renounce_ownership(ctx)
    }

    pub fn cancel_transfer(ctx: Context<MyAccountCancelTransfer>) -> Result<()> {
        MyAccount::cancel_transfer(ctx)
    }
}
```

## Account space for the ownership data

When you initialize an account that implements `Ownable`, allocate enough space for the ownership data:
- The `Ownership` struct uses 66 bytes. It contains two optional public keys of 33 bytes each.
- Add these 66 bytes to the size of your other account data.

Example:
```rust
#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 +    // Account discriminator
               66 +    // Ownership struct
               32      // Other account data
    )]
    pub account: Account<'info, MyAccount>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}
```

## Transfer ownership in two steps

1. The current owner starts the transfer:
```typescript
await program.methods
  .transferOwnership(newOwnerPubkey)
  .accounts({
    state: statePubkey,
    authority: currentOwner.publicKey,
  })
  .signers([currentOwner])
  .rpc();
```

2. The new owner accepts the transfer:
```typescript
await program.methods
  .acceptOwnership()
  .accounts({
    state: statePubkey,
    authority: newOwner.publicKey,
  })
  .signers([newOwner])
  .rpc();
```

The current owner or the pending owner can cancel the transfer before the new owner accepts it:
```typescript
await program.methods
  .cancelTransfer()
  .accounts({
    state: statePubkey,
    authority: ownerOrPendingOwner.publicKey,
  })
  .signers([ownerOrPendingOwner])
  .rpc();
```

## Errors

The library has these errors:
- `NotOwner`: the operation requires the current owner.
- `CannotTransferToSelf`: the owner tried to transfer ownership to the current owner.
- `NoPendingTransfer`: no transfer is in progress.
- `NotPendingOwner`: the caller is not the pending owner.
- `NotOwnerOrPendingOwner`: the caller must be the owner or the pending owner.
- `InvalidAddress`: you cannot transfer ownership to the zero address.

## Run the tests

The tests show how the library works, and they test edge cases. Run them from the `solana-ownable` directory:

1. Go to the `test-program` directory:
```bash
cd test-program
```

2. Run the Anchor tests:
```bash
anchor test
```

## Security considerations

- Be careful with `renounce_ownership`. It removes the owner privileges permanently.
- In the other instructions of your program, check ownership to get correct access control.
- In applications where security is critical, think about a time delay for ownership transfers.
- For each account that derives `Ownable`, always implement the full set of required instruction handlers. If a handler is missing, nobody can do that operation. For example, without `accept_ownership`, a pending owner cannot accept a transfer.
