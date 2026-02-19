# Poker Hand Evaluator

A web application that allows users to select 5 cards from a standard 52 card deck and evaluates the best poker hand.

## Features

- Interactive card selection interface
- Real time validation (prevents duplicate card selection)
- Poker hand evaluation (Royal Flush down to High Card)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

Start the server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Testing

This project uses Jest for testing. Tests cover:
- Poker hand evaluation logic
- Card parsing and validation
- API endpoints
- Edge cases and error handling

### Running Tests

Run all tests:
```bash
npm test
```

Run tests in watch mode (for development):
```bash
npm run test:watch
```

Generate test coverage report:
```bash
npm run test:coverage
```

### Test Structure

- `tests/evaluateHand.test.js` - Tests for poker hand evaluation logic
- `tests/api.test.js` - Tests for API endpoints

## Project Structure

```
poker-hand-evaluator/
├── public/
│   ├── index.html      # Frontend HTML
│   ├── app.js          # Frontend JavaScript
│   └── styles.css      # Styling
├── tests/
│   ├── evaluateHand.test.js  # Hand evaluation tests
│   └── api.test.js           # API endpoint tests
├── server.js           # Express server and evaluation logic
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Poker Hand Rankings

Hands are evaluated from highest to lowest:

1. **Royal Flush** - A, K, Q, J, 10 all same suit
2. **Straight Flush** - 5 consecutive cards same suit
3. **Quads** - Four of a kind
4. **Full House** - Three of a kind + pair
5. **Flush** - 5 cards same suit
6. **Straight** - 5 consecutive cards
7. **Three of a Kind** - Three cards same rank
8. **Two Pair** - Two pairs
9. **One Pair** - One pair
10. **High Card** - No matching cards

## Technologies Used

- **Backend**: Node.js, Express.js
- **Frontend**: Vanilla JavaScript, HTML, CSS
- **Testing**: Jest, Supertest
