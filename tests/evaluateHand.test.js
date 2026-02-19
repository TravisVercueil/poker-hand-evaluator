const { evaluateHand, parseCard, getRankValue, isStraight, isFlush, getRankCounts } = require('../server');

describe('Poker Hand Evaluation', () => {
  describe('parseCard', () => {
    test('Parse Card String', () => {
      expect(parseCard('A♥')).toEqual({ rank: 'A', suit: '♥' });
      expect(parseCard('10♠')).toEqual({ rank: '10', suit: '♠' });
      expect(parseCard('K♦')).toEqual({ rank: 'K', suit: '♦' });
    });
  });

  describe('getRankValue', () => {
    test('Check Correct Numeric Values', () => {
      expect(getRankValue('A')).toBe(14);
      expect(getRankValue('K')).toBe(13);
      expect(getRankValue('Q')).toBe(12);
      expect(getRankValue('J')).toBe(11);
      expect(getRankValue('10')).toBe(10);
      expect(getRankValue('2')).toBe(2);
    });
  });

  describe('isStraight', () => {
    test('Check Straight', () => {
      expect(isStraight(['5', '6', '7', '8', '9'])).toBe(true);
      expect(isStraight(['10', 'J', 'Q', 'K', 'A'])).toBe(true);
      expect(isStraight(['2', '3', '4', '5', '6'])).toBe(true);
      expect(isStraight(['A', '2', '3', '4', '5'])).toBe(true);
    });

    test('Reject Non Straight', () => {
      expect(isStraight(['2', '3', '4', '5', '7'])).toBe(false);
      expect(isStraight(['A', 'K', 'Q', 'J', '9'])).toBe(false);
    });
  });

  describe('isFlush', () => {
    test('flush', () => {
      expect(isFlush(['♥', '♥', '♥', '♥', '♥'])).toBe(true);
      expect(isFlush(['♠', '♠', '♠', '♠', '♠'])).toBe(true);
    });

    test('Reject Non Flush', () => {
      expect(isFlush(['♥', '♥', '♥', '♥', '♠'])).toBe(false);
      expect(isFlush(['♥', '♦', '♠', '♣', '♥'])).toBe(false);
    });
  });

  describe('getRankCounts', () => {
    test('should count rank occurrences correctly', () => {
      expect(getRankCounts(['A', 'A', 'A', 'A', 'K'])).toEqual([4, 1]);
      expect(getRankCounts(['A', 'A', 'A', 'K', 'K'])).toEqual([3, 2]);
      expect(getRankCounts(['A', 'A', 'K', 'Q', 'J'])).toEqual([2, 1, 1, 1]);
    });
  });

  describe('evaluateHand', () => {
    test('should throw error for invalid input', () => {
      expect(() => evaluateHand(null)).toThrow('Invalid hand');
      expect(() => evaluateHand([])).toThrow('Invalid hand');
      expect(() => evaluateHand(['A♥', 'K♥'])).toThrow('Invalid hand');
    });

    test('Royal Flush', () => {
      expect(evaluateHand(['10♥', 'J♥', 'Q♥', 'K♥', 'A♥'])).toBe('Royal Flush');
      expect(evaluateHand(['10♠', 'J♠', 'Q♠', 'K♠', 'A♠'])).toBe('Royal Flush');
    });

    test('Straight Flush', () => {
      expect(evaluateHand(['9♥', '10♥', 'J♥', 'Q♥', 'K♥'])).toBe('Straight Flush');
      expect(evaluateHand(['2♠', '3♠', '4♠', '5♠', '6♠'])).toBe('Straight Flush');
      expect(evaluateHand(['A♠', '2♠', '3♠', '4♠', '5♠'])).toBe('Straight Flush');
    });

    test('Quads', () => {
      expect(evaluateHand(['10♥', '10♦', '10♠', '10♣', 'A♥'])).toBe('Quads');
      expect(evaluateHand(['A♥', 'A♦', 'A♠', 'A♣', 'K♥'])).toBe('Quads');
    });

    test('Full House', () => {
      expect(evaluateHand(['10♥', '10♦', '10♠', 'A♥', 'A♠'])).toBe('Full House');
      expect(evaluateHand(['K♥', 'K♦', 'K♠', 'Q♥', 'Q♠'])).toBe('Full House');
    });

    test('Flush', () => {
      expect(evaluateHand(['2♥', '5♥', '7♥', '9♥', 'K♥'])).toBe('Flush');
      expect(evaluateHand(['A♠', '3♠', '5♠', '7♠', '9♠'])).toBe('Flush');
    });

    test('Straight', () => {
      expect(evaluateHand(['5♥', '6♦', '7♠', '8♣', '9♥'])).toBe('Straight');
      expect(evaluateHand(['10♥', 'J♦', 'Q♠', 'K♣', 'A♥'])).toBe('Straight');
      expect(evaluateHand(['A♥', '2♦', '3♠', '4♣', '5♥'])).toBe('Straight');
    });

    test('Three of a Kind', () => {
      expect(evaluateHand(['10♥', '10♦', '10♠', 'A♥', 'K♠'])).toBe('Three of a Kind');
      expect(evaluateHand(['K♥', 'K♦', 'K♠', 'A♥', 'Q♠'])).toBe('Three of a Kind');
    });

    test('Two Pair', () => {
      expect(evaluateHand(['10♥', '10♦', 'A♥', 'A♠', 'K♠'])).toBe('Two Pair');
      expect(evaluateHand(['K♥', 'K♦', 'Q♥', 'Q♠', 'A♠'])).toBe('Two Pair');
    });

    test('One Pair', () => {
      expect(evaluateHand(['10♥', '10♦', 'A♥', 'K♠', 'Q♠'])).toBe('One Pair');
      expect(evaluateHand(['A♥', 'A♦', 'K♥', 'Q♠', 'J♠'])).toBe('One Pair');
    });

    test('High Card', () => {
      expect(evaluateHand(['A♥', 'K♦', 'Q♠', 'J♣', '9♥'])).toBe('High Card');
      expect(evaluateHand(['2♥', '5♦', '7♠', '9♣', 'K♥'])).toBe('High Card');
    });

    test('Check Priority', () => {
      // Find Straight Flush First not just Straight or Flush
      expect(evaluateHand(['9♥', '10♥', 'J♥', 'Q♥', 'K♥'])).toBe('Straight Flush');
      
      // Find Flush First not just High Card
      expect(evaluateHand(['2♥', '5♥', '7♥', '9♥', 'K♥'])).toBe('Flush');
      
      // Find Full House First not just three of kind
      expect(evaluateHand(['10♥', '10♦', '10♠', 'A♥', 'A♠'])).toBe('Full House');
    });
  });
});
