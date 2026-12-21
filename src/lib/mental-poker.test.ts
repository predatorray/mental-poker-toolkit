import test from 'ava';

import { createPlayer, EncodedDeck } from './mental-poker';
import { encodeStandardCard, getStandard52Deck } from './poker';
import { PublicKey } from './sra';

test(`standard mental poker`, async (t) => {
  const deck = getStandard52Deck();

  const publicKey = new PublicKey(7n, 13n);
  const alice = await createPlayer({
    cards: deck.length,
    bits: 8,
    publicKey,
  });
  const deckEncoded = new EncodedDeck(
    deck.map((card) => BigInt(encodeStandardCard(card)))
  );
  const encryptedWithKeyA = alice.encryptAndShuffle(deckEncoded);

  const bob = await createPlayer({
    cards: deck.length,
    publicKey: alice.publicKey,
    bits: 8,
  });
  const encryptedWithKeyAKeyB = bob.encryptAndShuffle(encryptedWithKeyA);

  const encryptedWithIndividualKeyAKeyB = alice.decryptAndEncryptIndividually(
    encryptedWithKeyAKeyB
  );
  const encryptedBothKeysIndividually = bob.decryptAndEncryptIndividually(
    encryptedWithIndividualKeyAKeyB
  );

  const shuffledUnencryptedCards = encryptedBothKeysIndividually.cards
    .map((card, offset) => alice.getIndividualKey(offset).decrypt(card))
    .map((card, offset) => bob.getIndividualKey(offset).decrypt(card));

  const distinctCards = new Set(shuffledUnencryptedCards);
  t.is(distinctCards.size, 52);

  for (let i = 1; i <= 52; ++i) {
    t.true(distinctCards.has(BigInt(i)));
  }
});

test(`shuffle reaches every permutation with roughly equal probability`, (t) => {
  // 4 cards: 24 permutations. The old single-seed shuffle could only produce 12 of them.
  const counts = new Map<string, number>();
  const rounds = 12000;
  for (let i = 0; i < rounds; ++i) {
    const deck = new EncodedDeck([BigInt(0), BigInt(1), BigInt(2), BigInt(3)]);
    deck.shuffle();
    const key = deck.cards.join(',');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  t.is(counts.size, 24);
  const expected = rounds / 24;
  for (const c of counts.values()) {
    t.true(c > expected * 0.7 && c < expected * 1.3, `count ${c}`);
  }
});

test(`shuffle keeps every card`, (t) => {
  const cards = Array.from({ length: 136 }, (_, i) => BigInt(i));
  const deck = new EncodedDeck(cards.slice());
  deck.shuffle();
  t.deepEqual(
    [...deck.cards].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    cards
  );
  t.notDeepEqual(deck.cards, cards);
});

test(`seeded shuffle is reproducible`, (t) => {
  const make = () =>
    new EncodedDeck(Array.from({ length: 20 }, (_, i) => BigInt(i)));
  const a = make();
  const b = make();
  const c = make();
  a.shuffle(42);
  b.shuffle(42);
  c.shuffle(43);
  t.deepEqual(a.cards, b.cards);
  t.notDeepEqual(a.cards, c.cards);
});

test(`creating a player for a large deck with big primes is fast`, async (t) => {
  const start = Date.now();
  const alice = await createPlayer({ cards: 136, bits: 64 });
  await createPlayer({ cards: 136, bits: 64, publicKey: alice.publicKey });
  // generating 136 primes per player used to take several seconds
  t.true(Date.now() - start < 3000, `took ${Date.now() - start}ms`);
});
