> [!IMPORTANT]
> `main` is the development branch. If you develop an application, use the [latest release](https://github.com/risc0/risc0-solana/releases) instead.

# RISC Zero Solana

This repository contains the Solana programs and libraries that verify [RISC Zero] proofs on [Solana].
RISC Zero is a zero-knowledge platform for verifiable general computation.

## Verifier Router

The Verifier Router verifies RISC Zero zkVM proofs on chain. It does these things:

- It verifies Groth16 proofs from the RISC Zero zkVM on chain.
- It keeps a list of verifier programs. The owner adds verifiers to the list. The router sends each proof to the verifier that the selector of the proof names.
- It lets the owner, or any account that shows a proof of an exploit, stop a verifier permanently (emergency stop).

> [!IMPORTANT]
> If you want to verify RISC Zero proofs in your Solana program, integrate with the Verifier Router. To find the deployment for your chain, see the [list of verifier router deployments](https://dev.risczero.com/api/blockchain-integration/contracts/verifier#verifier-router). Do not deploy your own copies of the Groth16 verifier or the Verifier Router unless you know what you are doing.

## Libraries and examples for the verifier

These libraries and examples help you integrate with the verifier:

- [Groth16 Verifier][verifier]: a program that verifies Groth16 proofs with the Solana `alt_bn128` system calls.
- [Ownable Library][ownable]: a library that gives Solana programs a secure, two-step transfer of ownership.
- [Example Code][examples]: integration code that shows how to use the verifier.

## Documentation for RISC Zero

The [Developer Documentation] contains the full documentation for RISC Zero. It includes guides to [write zkVM programs][risc0-quickstart].

## Links to the components

- [Groth16 Verifier Program][verifier]
- [Verifier Router][router]
- [Ownable Library][ownable]
- [Example Code][examples]

## Audits

Veridise audited the code at commit [3be7250](https://github.com/boundless-xyz/risc0-solana/tree/3be7250bbb16d27ab7c5256b19d2ee5d151bd0a1). The fixes that the audit suggested are applied in [ee41593](https://github.com/boundless-xyz/risc0-solana/tree/ee415935d04a948f27a346b563391900bdad6486).

See the [full audit report](https://github.com/boundless-xyz/boundless-security/blob/879e3fb449f43636d52a07072c17f570eb2c6317/audits/2025_10_Veridise%20(Solana%20Verifier).pdf).


[RISC Zero]: https://github.com/risc0/risc0
[Solana]: https://solana.com
[examples]: ./examples
[router]: ./solana-verifier
[ownable]: ./solana-ownable
[verifier]: ./solana-verifier/programs/groth_16_verifier
[risc0-quickstart]: https://dev.risczero.com/api/zkvm/quickstart
[Developer Documentation]: https://dev.risczero.com
