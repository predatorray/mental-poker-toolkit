import test from 'ava';
import { gcd } from 'bigint-crypto-utils';

import { generateShamirRivestAdleman, PublicKey } from './sra';

for (const bits of [8, 16]) {
  test(`encrypt and decrypt (bits = ${bits})`, async (t) => {
    const sra = await generateShamirRivestAdleman({
      bits,
      keys: {
        p: BigInt(7),
        q: BigInt(13),
        e: BigInt(5),
      },
    });
    const message = BigInt(4);
    const cipher = sra.encrypt(message);
    const decrypted = sra.decrypt(cipher);
    t.is(decrypted, message);
  });

  test(`encrypt and decrypt using random e (bits = ${bits})`, async (t) => {
    const sra = await generateShamirRivestAdleman({
      bits,
      keys: {
        p: BigInt(7),
        q: BigInt(13),
      },
    });
    const message = BigInt(4);
    const cipher = sra.encrypt(message);
    const decrypted = sra.decrypt(cipher);
    t.is(decrypted, message);
  });

  test(`encrypt and decrypt using random p q & e (bits = ${bits})`, async (t) => {
    const sra = await generateShamirRivestAdleman({
      bits,
    });
    const message = BigInt(4);
    const cipher = sra.encrypt(message);
    const decrypted = sra.decrypt(cipher);
    t.is(decrypted, message);
  });

  test(`commutative encryption (bits = ${bits})`, async (t) => {
    const alice = await generateShamirRivestAdleman({
      bits,
    });
    const bob = await generateShamirRivestAdleman({
      bits,
      keys: {
        p: alice.publicKey.p,
        q: alice.publicKey.q,
      },
    });
    const message = BigInt(4);
    const aliceCipher = alice.encrypt(message);
    const aliceBobCipher = bob.encrypt(aliceCipher);
    const bobCipher = alice.decrypt(aliceBobCipher);
    const actualDecrypted = bob.decrypt(bobCipher);
    t.is(actualDecrypted, message);
  });
}

test(`generateE returns an odd exponent of the requested size coprime to phi`, async (t) => {
  const publicKey = new PublicKey(BigInt(1000003), BigInt(1000033));
  for (let i = 0; i < 50; ++i) {
    const e = await publicKey.generateE(16);
    t.is(e.toString(2).length, 16);
    t.is(e % BigInt(2), BigInt(1));
    t.is(gcd(e, publicKey.phi), BigInt(1));
    t.not(e % publicKey.phi, BigInt(1));
  }
});

test(`generateE never returns an identity exponent on tiny primes`, async (t) => {
  // phi = 72: exponents congruent to 1 (e.g. 73) must be skipped
  const publicKey = new PublicKey(BigInt(7), BigInt(13));
  for (let i = 0; i < 200; ++i) {
    const e = await publicKey.generateE(8);
    t.not(e % publicKey.phi, BigInt(1));
    t.is(gcd(e, publicKey.phi), BigInt(1));
  }
});
