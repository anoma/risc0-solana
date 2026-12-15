# Solana Zero-Knowledge Proof Example Project

This example shows how to use the RISC Zero zero-knowledge prover with Solana.
It contains a Solana program that keeps a nonce value on chain.
A user can increment the nonce only if the user gives a valid ZK proof.

## Programs in this example

The example has these parts:

- **Solana programs**: programs that verify proofs and keep state on chain.
  - `verifier_router`: sends each proof to the correct verifier.
  - `groth_16_verifier`: the RISC Zero Groth16 verifier, which verifies the proof.
  - `solana-counter` (program module `solana_examples`): the example program, which uses the data from a RISC Zero proof.

- **RISC Zero guest program**: the off-chain program that the prover proves.
  - It is in `zkvm/methods/guest`.
  - It increments the nonce.

- **Host program**: a Rust program that is the Solana client and sends data to the prover.
  - It is in `zkvm/host`.
  - On the first run, it initializes the account of the example program.
  - It generates the proof and sends it to Solana.

## Prerequisites

- Rust and Cargo
- Solana Tools
- Anchor Framework
- Node.js and Yarn

## Set up and deploy the programs

1. Configure the local environment:
```bash
# Configure Solana for localhost
solana config set --url localhost

# Generate a new keypair if needed
solana-keygen new
```

2. Start the local validator:
```bash
# Run this in a separate terminal
solana-test-validator -r
```

3. Build and deploy the Verifier Router programs:
```bash
# Go to the Solana Verifier programs to deploy them locally
cd solana-verifier

# Install the dependencies for the scripts
yarn install

# Sync keys for local deploy
anchor keys sync

# Build the programs so that IDLs are generated
INITIAL_OWNER=$(solana address) anchor build

# Generate client code for scripts before first run
yarn run client

# Deploy the programs locally
yarn run deploy
```

4. Build and deploy the example program:
```bash
# Go to the Solana Examples directory for everything else
cd ../examples/counter

# Sync keys for local deploy
anchor keys sync

# Build the program
anchor build

# Deploy the program locally
anchor deploy
```

## Run the example

```bash
# Go to the Client program directory
cd zkvm

# Run the example program
RUST_LOG=info cargo run
```

The host program does these steps:

1. It generates a new keypair and requests an airdrop. This shows that any account can submit proofs.
2. If the example program is not initialized, it initializes it.
3. It generates a ZK proof that increments the nonce.
4. It sends the proof to the Solana program.

The Solana program then verifies the proof on chain. If the proof is valid, the program increments the nonce.

## How a nonce increment works

1. **Initialization**
   - The Solana program sets the nonce to 0.
   - It stores the RISC Zero image ID. The image ID makes sure that each proof comes from the unmodified guest program.

2. **Proof generation**
   - The user asks to increment the nonce.
   - The host program reads the current nonce from Solana.
   - The host program uses the RISC Zero guest program to generate a proof.
   - The proof shows that the user of the signing account ran the guest program.

3. **On-chain verification**
   - The host program sends the proof to the Solana program.
   - The Solana program checks these conditions:
     - The proof is for the correct image ID.
     - The nonce in the proof is the current nonce plus 1.
     - The public key in the proof is the public key of the sender.
   - If all conditions are true, the program increments the nonce.

## Source files

### Solana program (`programs/solana-counter/src/lib.rs`)
This program keeps the state and verifies proofs on chain:
- It stores the current nonce and the image ID of the guest program.
- It verifies proofs through the Verifier Router.
- It updates the state when a proof is valid.

### Guest program (`zkvm/methods/guest/src/main.rs`)
This program does three things:
- It reads the public key of the account and the current nonce as input.
- It increments the nonce.
- It writes the public key and the incremented nonce to the journal of the proof.

### Host program (`zkvm/host/src/main.rs`)
This program controls the steps of the proof:
- If the Solana example program is not initialized, it initializes it.
- It reads the current state from Solana.
- It uses the guest program to generate proofs.
- It sends the proofs to the Solana program.

## Development notes

- Deploy the Verifier Router programs before the example program.
- To see the program output during tests, use `solana logs`.
- `anchor keys sync` writes the program IDs from the keypairs in `target/deploy/` into `Anchor.toml` and into the `declare_id!` of each program.

## Troubleshooting

If you have a problem, do these checks:

1. Make sure that the local validator runs:
```bash
solana cluster-version
```

2. Check the balance of the account:
```bash
solana balance
```

3. If necessary, reset the local validator:
```bash
solana-test-validator -r
```

4. Make sure that the programs are deployed:
```bash
solana program show --programs --all
```
