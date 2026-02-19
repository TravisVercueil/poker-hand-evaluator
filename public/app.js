const PokerHandEvaluator = (() => {
    // declare constants
    const HAND_SIZE = 5;
    const RED_SUITS = ['♥', '♦'];
    const BLACK_SUITS = ['♠', '♣'];
    const SUITS = ['♠', '♥', '♦', '♣'];
    const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const EMPTY_SLOT_TEXT = 'Empty';
    
    // app state for ssot
    const state = {
        selectedCards: Array(HAND_SIZE).fill(null), 
        currentSlot: 0, 
        deck: [] 
    };
    
    const elements = {
        deckContainer: null,
        cardSlots: null,
        removeButtons: null,
        evaluateBtn: null,
        result: null
    };
    
    // deck building
    function initializeDeck() {
        state.deck = [];
        SUITS.forEach(suit => {
            RANKS.forEach(rank => {
                state.deck.push({ 
                    suit, 
                    rank, 
                    display: `${rank}${suit}`
                });
            });
        });
    }
    
    // function to get suit color
    function getSuitColor(suit) {
        return RED_SUITS.includes(suit) ? 'red-suit' : 'black-suit';
    }
    
    // function to check if card is red
    function isRedSuit(cardDisplay) {
        return RED_SUITS.some(suit => cardDisplay.includes(suit));
    }
    
    // function to create a clickable card button
    function createCardButton(card) {
        const cardBtn = document.createElement('button');
        cardBtn.className = 'card-btn';
        cardBtn.textContent = card.display;
        cardBtn.dataset.card = card.display;
        cardBtn.classList.add(getSuitColor(card.suit));
        
        // disable if already selected
        if (state.selectedCards.includes(card.display)) {
            cardBtn.disabled = true;
            cardBtn.classList.add('disabled');
        }
        
        cardBtn.addEventListener('click', () => selectCard(card.display));
        return cardBtn;
    }
    
    // function to render the deck
    function renderDeck() {
        if (!elements.deckContainer) return;
        
        elements.deckContainer.innerHTML = '';
        
        SUITS.forEach(suit => {
            const row = document.createElement('div');
            row.className = 'suit-row';
            
            RANKS.forEach(rank => {
                const card = { suit, rank, display: `${rank}${suit}` };
                const cardBtn = createCardButton(card);
                row.appendChild(cardBtn);
            });
            
            elements.deckContainer.appendChild(row);
        });
    }
    
    // function to apply red/black color class to card slot
    function applyCardColor(cardDisplay, slotElement) {
        const colorClass = isRedSuit(cardDisplay) ? 'red-suit' : 'black-suit';
        const oppositeClass = isRedSuit(cardDisplay) ? 'black-suit' : 'red-suit';
        
        slotElement.classList.remove(oppositeClass);
        slotElement.classList.add(colorClass);
        slotElement.classList.add('has-card');
    }
    
    // function to show/hide remove button
    function updateRemoveButton(slotIndex, show) {
        const removeBtn = elements.removeButtons[slotIndex];
        if (removeBtn) {
            removeBtn.style.display = show ? 'flex' : 'none';
        }
    }
    
    // function to update a slot with a card
    function updateCardSlot(slotIndex, cardDisplay) {
        const slotElement = elements.cardSlots[slotIndex];
        if (!slotElement) return;
        
        slotElement.textContent = cardDisplay;
        applyCardColor(cardDisplay, slotElement);
        updateRemoveButton(slotIndex, true);
    }
    
    // function to clear a slot back to empty
    function clearCardSlot(slotIndex) {
        const slotElement = elements.cardSlots[slotIndex];
        if (!slotElement) return;
        
        slotElement.textContent = EMPTY_SLOT_TEXT;
        slotElement.classList.remove('red-suit', 'black-suit', 'has-card');
        updateRemoveButton(slotIndex, false);
    }
    
    // function to find first empty slot
    function findEmptySlot() {
        return state.selectedCards.findIndex(card => card === null);
    }
    
    // card selection logic

    function selectCard(cardDisplay) {
        const emptySlotIndex = findEmptySlot();
        
        if (emptySlotIndex === -1) {
            // if all slots are full then replace current slot and move to next
            state.selectedCards[state.currentSlot] = cardDisplay;
            updateCardSlot(state.currentSlot, cardDisplay);
            state.currentSlot = (state.currentSlot + 1) % HAND_SIZE;
        } else {
            // if an empty slot is found then fill it
            state.selectedCards[emptySlotIndex] = cardDisplay;
            updateCardSlot(emptySlotIndex, cardDisplay);
            state.currentSlot = emptySlotIndex;
        }
        
        renderDeck(); // re render to update disabled states
        updateEvaluateButton();
    }
    
    // Removes card from slot
    function removeCard(slotIndex) {
        if (slotIndex < 0 || slotIndex >= HAND_SIZE) return;
        if (!state.selectedCards[slotIndex]) return;
        
        state.selectedCards[slotIndex] = null;
        clearCardSlot(slotIndex);
        renderDeck(); // re enable the card in deck
        updateEvaluateButton();
    }
    
    // function to update evaluate button state
    function updateEvaluateButton() {
        if (!elements.evaluateBtn) return;
        
        const filledCount = state.selectedCards.filter(card => card !== null).length;
        elements.evaluateBtn.disabled = filledCount !== HAND_SIZE;
    }
    
    // function to call API and evaluate hand
    async function evaluateHand() {
        const filledCards = state.selectedCards.filter(card => card !== null);
        if (filledCards.length !== HAND_SIZE) return;
        
        if (elements.evaluateBtn) {
            elements.evaluateBtn.disabled = true;
        }
        
        if (elements.result) {
            elements.result.textContent = 'Evaluating...';
        }
        
        try {
            const response = await fetch('/api/evaluate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ cards: filledCards })
            });
            
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error('Server returned non-JSON response');
            }
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Server error');
            }
            
            if (elements.result) {
                elements.result.textContent = data.hand || 'Unknown hand';
            }
        } catch (error) {
            console.error('Error evaluating hand:', error);
            if (elements.result) {
                elements.result.textContent = `Error: ${error.message || 'Failed to evaluate hand'}`;
            }
        } finally {
            updateEvaluateButton();
        }
    }
    
    // function to attach all event listeners
    function setupEventListeners() {
        // click card display to remove
        elements.cardSlots.forEach((slot, index) => {
            slot.addEventListener('click', () => {
                if (state.selectedCards[index]) {
                    removeCard(index);
                }
            });
        });
        
        // click remove button to remove
        elements.removeButtons.forEach((btn, index) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeCard(index);
            });
        });
        
        // evaluate button click
        if (elements.evaluateBtn) {
            elements.evaluateBtn.addEventListener('click', evaluateHand);
        }
    }
    
    function initializeElements() {
        elements.deckContainer = document.getElementById('deck');
        elements.cardSlots = Array.from(document.querySelectorAll('.card-display'));
        elements.removeButtons = Array.from(document.querySelectorAll('.remove-btn'));
        elements.evaluateBtn = document.getElementById('evaluateBtn');
        elements.result = document.getElementById('result');
        
        // error checks
        if (!elements.deckContainer) {
            console.error('Deck container not found');
        }
        if (elements.cardSlots.length !== HAND_SIZE) {
            console.error(`Expected ${HAND_SIZE} card slots, found ${elements.cardSlots.length}`);
        }
    }
    
    // function to initialize everything in order
    function init() {
        initializeElements();
        initializeDeck();
        setupEventListeners();
        renderDeck();
        updateEvaluateButton();
    }
    
    return {
        init,
        selectCard,
        removeCard,
        getSelectedCards: () => [...state.selectedCards]
    };
})();


document.addEventListener('DOMContentLoaded', () => {
    PokerHandEvaluator.init();
});
