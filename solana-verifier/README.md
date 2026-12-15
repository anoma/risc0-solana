# Solana Zero-Knowledge Proof Verifier Router

This project manages the verification of zero-knowledge proofs on Solana. A router program sends each proof to a registered verifier program. Nobody can upgrade a registered verifier, and each verifier has an emergency stop. Scripts let you deploy and administer the programs.

## What the router and its scripts do

The Verifier Router has these functions:
- The owner registers ZK proof verifiers. The router sends each proof to the verifier that the selector of the proof names.
- An emergency stop disables a verifier permanently. The owner can trigger it. Any account can also trigger it with a proof of an exploit. That is a proof that the verifier accepts for a zero image ID and a zero journal digest.
- Ownership transfers occur in two steps.

The scripts manage the programs:
- They sign with a local keypair or with the Fireblocks HSM.
- They add more verifiers in addition to the Groth16 program (`groth_16_verifier`) that the router supports at this time.
- They manage and transfer ownership.
- They let the owner do an emergency stop.

## Get started

### Prerequisites
- Rust and Cargo
- Solana Tool Suite
- Node.js and Yarn
- Anchor Framework

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd solana-verifier
```

2. Install the dependencies:
```bash
yarn install
```

3. Configure the environment:
```bash
cp example.env .env
# Edit .env with your configuration
```

4. If necessary, generate a new Solana keypair:
```bash
solana-keygen new
```

> [!IMPORTANT]
> You need a Solana keypair to build the router. Do this step even if you do not plan to deploy.

### Deployment

Before it starts, `yarn run deploy` checks two balances. By default, the deployer account (the local keypair) must have at least 6 SOL (`MINIMUM_DEPLOY_BALANCE`). By default, the owner account (the transaction signer) must have at least 1 SOL (`MINIMUM_BALANCE`).

1. Deploy the router and the initial verifier:
```bash
anchor keys sync
INITIAL_OWNER=$(solana address) anchor build
yarn run client
yarn run deploy
```

2. (Optional) Add more verifier programs:
```bash
yarn run add
```

## System architecture

### Components

1. **Router program**: the central registry, which sends each proof to its verifier.
2. **Verifier programs**: the verifier implementations, for example Groth16.
3. **Client programs**: programs that use the router to verify proofs.

## Administration of the router

### Router management

1. Transfer ownership:
```bash
NEW_OWNER=<pubkey> yarn run transfer
yarn run accept  # Run on new owner's machine
```

2. Add a verifier. The router accepts the verifier only if the upgrade authority of the verifier program is the router PDA:
```bash
VERIFIER_ADDRESS=<address> SELECTOR=<selector-hex> yarn run add
```

3. Do an emergency stop. The script asks for the selector of the verifier two times, and then for a confirmation phrase. You cannot undo an emergency stop:
```bash
yarn run estop  # Follow prompts
```

## Development tools

### Scripts
All scripts read their values from the environment. For the full list of options, see `example.env`.

- `yarn run deploy`: deploy the programs.
- `yarn run add`: add a new verifier.
- `yarn run estop`: emergency stop by the owner.
- `yarn run transfer`: transfer ownership.
- `yarn run accept`: accept ownership.
- `yarn run renounce`: renounce ownership. The router program has no `renounce_ownership` instruction, so this script cannot renounce the ownership of the router.
- `yarn run client`: generate the TypeScript clients.

### Environment variables

For the full configuration options, see `example.env`. The options include these groups:
- Network endpoints
- Account addresses
- Deployment settings
- Fireblocks integration (optional)

## Testing

```bash
INITIAL_OWNER=$(solana address) anchor test
```
