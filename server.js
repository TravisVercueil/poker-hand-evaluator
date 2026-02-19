const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - must be before routes
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// API routes - must be before static file serving
// endpoint to check if the server is running
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Poker Hand Evaluator API is running',
    timestamp: new Date().toISOString()
  });
});

// Export functions for testing
function parseCard(cardString) {
    const suit = cardString.slice(-1);
    const rank = cardString.slice(0, -1);
    return { rank, suit };
}

function getRankValue(rank) {
    const rankMap = {
        'A': 14, 'K': 13, 'Q': 12, 'J': 11,
        '10': 10, '9': 9, '8': 8, '7': 7,
        '6': 6, '5': 5, '4': 4, '3': 3, '2': 2
    };
    return rankMap[rank] || 0;
}

function isStraight(ranks) {
    const values = ranks.map(r => getRankValue(r)).sort((a, b) => a - b);
    
    // Check for A-2-3-4-5 straight 
    if (values[0] === 2 && values[1] === 3 && values[2] === 4 && 
        values[3] === 5 && values[4] === 14) {
        return true;
    }
    
    // Check for straight
    for (let i = 1; i < values.length; i++) {
        if (values[i] !== values[i - 1] + 1) {
            return false;
        }
    }
    return true;
}

function isFlush(suits) {
    return suits.every(suit => suit === suits[0]);
}

function getRankCounts(ranks) {
    const counts = {};
    ranks.forEach(rank => {
        counts[rank] = (counts[rank] || 0) + 1;
    });
    return Object.values(counts).sort((a, b) => b - a);
}

function evaluateHand(cards) {
    if (!cards || cards.length !== 5) {
        throw new Error('Invalid hand: must have exactly 5 cards');
    }
    
    const parsedCards = cards.map(parseCard);
    
    // Validate parsed cards
    for (let i = 0; i < parsedCards.length; i++) {
        if (!parsedCards[i].rank || !parsedCards[i].suit) {
            throw new Error(`Invalid card format at index ${i}: ${cards[i]}`);
        }
    }
    
    const ranks = parsedCards.map(c => c.rank);
    const suits = parsedCards.map(c => c.suit);
    const rankCounts = getRankCounts(ranks);
    
    const straight = isStraight(ranks);
    const flush = isFlush(suits);
    
    // Royal Flush, 10 to A same suit
    if (straight && flush) {
        const values = ranks.map(r => getRankValue(r)).sort((a, b) => a - b);
        if (values[0] === 10 && values[4] === 14) {
            return 'Royal Flush';
        }
        return 'Straight Flush';
    }
    
    // Four of a Kind 
    if (rankCounts[0] === 4) {
        return 'Quads';
    }
    
    // Full House 
    if (rankCounts[0] === 3 && rankCounts[1] === 2) {
        return 'Full House';
    }
    
    // Flush
    if (flush) {
        return 'Flush';
    }
    
    // Straight
    if (straight) {
        return 'Straight';
    }
    
    // Three of a Kind
    if (rankCounts[0] === 3) {
        return 'Three of a Kind';
    }
    
    // Two Pair
    if (rankCounts[0] === 2 && rankCounts[1] === 2) {
        return 'Two Pair';
    }
    
    // One Pair
    if (rankCounts[0] === 2) {
        return 'One Pair';
    }
    
    // High Card
    return 'High Card';
}

// endpoint to evaluate poker hand
app.post('/api/evaluate', (req, res) => {
  try {
    const { cards } = req.body;
    
    if (!cards || !Array.isArray(cards) || cards.length !== 5) {
      return res.status(400).json({ 
        error: 'Invalid request. Must provide exactly 5 cards.' 
      });
    }
    
    const hand = evaluateHand(cards);
    res.json({ hand });
  } catch (error) {
    console.error('Error evaluating hand:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

app.use(express.static('public'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    parseCard,
    getRankValue,
    isStraight,
    isFlush,
    getRankCounts,
    evaluateHand,
    app
  };
}

// start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
