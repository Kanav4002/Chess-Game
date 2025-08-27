// Chess Game Implementation
class ChessGame {
    constructor() {
        this.board = this.initializeBoard();
        this.currentTurn = 'white';
        this.selectedSquare = null;
        this.possibleMoves = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameState = 'playing'; // playing, check, checkmate, stalemate
        this.moveHistory = [];
        this.lastMove = null;

        // Chess piece images - using text symbols as fallback for now
        this.pieceImages = {
            'white-king': '♔',
            'white-queen': '♕',
            'white-rook': '♖',
            'white-bishop': '♗',
            'white-knight': '♘',
            'white-pawn': '♙',
            'black-king': '♚',
            'black-queen': '♛',
            'black-rook': '♜',
            'black-bishop': '♝',
            'black-knight': '♞',
            'black-pawn': '♟'
        };

        // Alternative: Try to load external images, fallback to text
        this.loadPieceImages();

        this.init();
    }

    loadPieceImages() {
        // Try to load external images, fallback to text symbols if they fail
        const externalImages = {
            'white-king': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wk.png',
            'white-queen': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wq.png',
            'white-rook': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wr.png',
            'white-bishop': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wb.png',
            'white-knight': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png',
            'white-pawn': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wp.png',
            'black-king': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bk.png',
            'black-queen': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bq.png',
            'black-rook': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/br.png',
            'black-bishop': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bb.png',
            'black-knight': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bn.png',
            'black-pawn': 'https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bp.png'
        };

        // Test if external images load
        Object.keys(externalImages).forEach(pieceKey => {
            const img = new Image();
            img.onload = () => {
                this.pieceImages[pieceKey] = externalImages[pieceKey];
                // Re-render board if images load after initial render
                if (this.board) this.renderBoard();
            };
            img.src = externalImages[pieceKey];
        });
    }

    init() {
        this.createBoard();
        this.renderBoard();
        this.setupEventListeners();
        this.updateGameStatus();
    }

    initializeBoard() {
        const board = Array(8).fill().map(() => Array(8).fill(null));

        // Place pawns
        for (let col = 0; col < 8; col++) {
            board[1][col] = { type: 'pawn', color: 'black' };
            board[6][col] = { type: 'pawn', color: 'white' };
        }

        // Place other pieces
        const pieceOrder = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

        for (let col = 0; col < 8; col++) {
            board[0][col] = { type: pieceOrder[col], color: 'black' };
            board[7][col] = { type: pieceOrder[col], color: 'white' };
        }

        return board;
    }

    createBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                boardElement.appendChild(square);
            }
        }
    }

    renderBoard() {
        const squares = document.querySelectorAll('.square');

        squares.forEach(square => {
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            const piece = this.board[row][col];

            square.innerHTML = '';
            square.classList.remove('selected', 'possible-move', 'last-move');

            // Highlight last move
            if (this.lastMove &&
                ((this.lastMove.from.row === row && this.lastMove.from.col === col) ||
                 (this.lastMove.to.row === row && this.lastMove.to.col === col))) {
                square.classList.add('last-move');
            }

            if (piece) {
                const pieceSymbol = this.pieceImages[`${piece.color}-${piece.type}`];

                if (pieceSymbol.startsWith('http')) {
                    // It's an image URL
                    const pieceElement = document.createElement('img');
                    pieceElement.className = 'chess-piece';
                    pieceElement.src = pieceSymbol;
                    pieceElement.draggable = true;
                    pieceElement.dataset.piece = `${piece.color}-${piece.type}`;
                    pieceElement.onerror = () => {
                        // Fallback to text symbol if image fails to load
                        pieceElement.style.display = 'none';
                        const textElement = document.createElement('div');
                        textElement.className = 'chess-piece-text';
                        textElement.textContent = this.getTextSymbol(piece);
                        textElement.draggable = true;
                        textElement.dataset.piece = `${piece.color}-${piece.type}`;
                        square.appendChild(textElement);
                    };
                    square.appendChild(pieceElement);
                } else {
                    // It's a text symbol
                    const pieceElement = document.createElement('div');
                    pieceElement.className = 'chess-piece-text';
                    pieceElement.textContent = pieceSymbol;
                    pieceElement.draggable = true;
                    pieceElement.dataset.piece = `${piece.color}-${piece.type}`;
                    square.appendChild(pieceElement);
                }
            }
        });

        this.updateCapturedPieces();
    }

    getTextSymbol(piece) {
        const textSymbols = {
            'white-king': '♔',
            'white-queen': '♕',
            'white-rook': '♖',
            'white-bishop': '♗',
            'white-knight': '♘',
            'white-pawn': '♙',
            'black-king': '♚',
            'black-queen': '♛',
            'black-rook': '♜',
            'black-bishop': '♝',
            'black-knight': '♞',
            'black-pawn': '♟'
        };
        return textSymbols[`${piece.color}-${piece.type}`] || '?';
    }

    setupEventListeners() {
        const boardElement = document.getElementById('chess-board');
        const resetBtn = document.getElementById('reset-btn');

        // Click events
        boardElement.addEventListener('click', (e) => {
            const square = e.target.closest('.square');
            if (square) {
                this.handleSquareClick(square);
            }
        });

        // Drag and drop events
        boardElement.addEventListener('dragstart', (e) => {
            this.handleDragStart(e);
        });

        boardElement.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.handleDragOver(e);
        });

        boardElement.addEventListener('dragleave', (e) => {
            this.handleDragLeave(e);
        });

        boardElement.addEventListener('drop', (e) => {
            this.handleDrop(e);
        });

        boardElement.addEventListener('dragend', (e) => {
            this.handleDragEnd(e);
        });

        resetBtn.addEventListener('click', () => {
            this.resetGame();
        });
    }

    handleDragStart(e) {
        const piece = e.target;
        if (!piece.classList.contains('chess-piece') && !piece.classList.contains('chess-piece-text')) return;

        const square = piece.closest('.square');
        if (!square) return;

        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const pieceData = this.board[row][col];

        if (!pieceData || pieceData.color !== this.currentTurn) {
            e.preventDefault();
            return;
        }

        // Store drag source
        this.dragSource = { row, col };

        // Select the square
        this.selectSquare(square);

        // Set drag data
        e.dataTransfer.setData('text/plain', JSON.stringify(this.dragSource));
        e.dataTransfer.effectAllowed = 'move';

        // Add dragging class
        piece.classList.add('dragging');

        // Create custom drag image
        const dragImage = piece.cloneNode(true);
        dragImage.style.transform = 'scale(1.2) rotate(5deg)';
        e.dataTransfer.setDragImage(dragImage, dragImage.width / 2, dragImage.height / 2);
    }

    handleDragOver(e) {
        e.preventDefault();
        const square = e.target.closest('.square');
        if (square && !square.classList.contains('possible-move')) {
            square.classList.add('drag-over');
        }
    }

    handleDragLeave(e) {
        const square = e.target.closest('.square');
        if (square) {
            square.classList.remove('drag-over');
        }
    }

    handleDrop(e) {
        e.preventDefault();

        const targetSquare = e.target.closest('.square');
        if (!targetSquare) return;

        targetSquare.classList.remove('drag-over');

        let fromData;
        try {
            fromData = JSON.parse(e.dataTransfer.getData('text/plain'));
        } catch (err) {
            return;
        }

        if (!fromData) return;

        const toRow = parseInt(targetSquare.dataset.row);
        const toCol = parseInt(targetSquare.dataset.col);

        // Check if this is a valid move
        if (this.isValidMove(fromData.row, fromData.col, toRow, toCol)) {
            this.makeMove(fromData.row, fromData.col, toRow, toCol);
        } else {
            this.deselectSquare();
        }
    }

    handleDragEnd(e) {
        const piece = e.target;
        if (piece.classList.contains('chess-piece') || piece.classList.contains('chess-piece-text')) {
            piece.classList.remove('dragging');
        }

        // Clean up drag-over classes
        document.querySelectorAll('.drag-over').forEach(square => {
            square.classList.remove('drag-over');
        });

        this.dragSource = null;
    }

    handleSquareClick(square) {
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const piece = this.board[row][col];

        if (this.selectedSquare) {
            const selectedRow = parseInt(this.selectedSquare.dataset.row);
            const selectedCol = parseInt(this.selectedSquare.dataset.col);

            // If clicking on the same square, deselect
            if (selectedRow === row && selectedCol === col) {
                this.deselectSquare();
                return;
            }

            // Check if this is a valid move
            if (this.isValidMove(selectedRow, selectedCol, row, col)) {
                this.makeMove(selectedRow, selectedCol, row, col);
            } else {
                this.deselectSquare();
                // If there's a piece of the current player's color, select it
                if (piece && piece.color === this.currentTurn) {
                    this.selectSquare(square);
                }
            }
        } else {
            // Select square if it contains a piece of the current player's color
            if (piece && piece.color === this.currentTurn) {
                this.selectSquare(square);
            }
        }
    }

    selectSquare(square) {
        this.deselectSquare();
        this.selectedSquare = square;
        square.classList.add('selected');

        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        this.showPossibleMoves(row, col);
    }

    deselectSquare() {
        if (this.selectedSquare) {
            this.selectedSquare.classList.remove('selected');
            this.selectedSquare = null;
        }
        this.clearPossibleMoves();
    }

    showPossibleMoves(row, col) {
        this.clearPossibleMoves();
        const piece = this.board[row][col];
        this.possibleMoves = this.getPossibleMoves(piece, row, col);

        this.possibleMoves.forEach(move => {
            const square = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
            if (square) {
                square.classList.add('possible-move');
            }
        });
    }

    clearPossibleMoves() {
        document.querySelectorAll('.possible-move').forEach(square => {
            square.classList.remove('possible-move');
        });
        this.possibleMoves = [];
    }

    getPossibleMoves(piece, row, col) {
        const moves = [];

        switch (piece.type) {
            case 'pawn':
                moves.push(...this.getPawnMoves(piece.color, row, col));
                break;
            case 'rook':
                moves.push(...this.getRookMoves(piece.color, row, col));
                break;
            case 'knight':
                moves.push(...this.getKnightMoves(piece.color, row, col));
                break;
            case 'bishop':
                moves.push(...this.getBishopMoves(piece.color, row, col));
                break;
            case 'queen':
                moves.push(...this.getQueenMoves(piece.color, row, col));
                break;
            case 'king':
                moves.push(...this.getKingMoves(piece.color, row, col));
                break;
        }

        return moves.filter(move => this.isValidSquareMove(piece, row, col, move.row, move.col));
    }

    getPawnMoves(color, row, col) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;

        // Forward move (one square)
        const oneSquareForward = row + direction;
        if (this.isValidSquare(oneSquareForward, col) && !this.board[oneSquareForward][col]) {
            moves.push({ row: oneSquareForward, col });

            // Double move from starting position
            const twoSquaresForward = row + 2 * direction;
            if (row === startRow && this.isValidSquare(twoSquaresForward, col) && !this.board[twoSquaresForward][col]) {
                moves.push({ row: twoSquaresForward, col });
            }
        }

        // Diagonal captures
        for (const colOffset of [-1, 1]) {
            const newCol = col + colOffset;
            const captureRow = row + direction;
            if (this.isValidSquare(captureRow, newCol) &&
                this.board[captureRow][newCol] &&
                this.board[captureRow][newCol].color !== color) {
                moves.push({ row: captureRow, col: newCol });
            }
        }

        return moves;
    }

    getRookMoves(color, row, col) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];

        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dRow * i;
                const newCol = col + dCol * i;

                if (!this.isValidSquare(newRow, newCol)) break;

                if (this.board[newRow][newCol]) {
                    if (this.board[newRow][newCol].color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }

                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    }

    getKnightMoves(color, row, col) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        for (const [dRow, dCol] of knightMoves) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            if (this.isValidSquare(newRow, newCol) &&
                (!this.board[newRow][newCol] || this.board[newRow][newCol].color !== color)) {
                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    }

    getBishopMoves(color, row, col) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dRow * i;
                const newCol = col + dCol * i;

                if (!this.isValidSquare(newRow, newCol)) break;

                if (this.board[newRow][newCol]) {
                    if (this.board[newRow][newCol].color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }

                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    }

    getQueenMoves(color, row, col) {
        return [...this.getRookMoves(color, row, col), ...this.getBishopMoves(color, row, col)];
    }

    getKingMoves(color, row, col) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (const [dRow, dCol] of directions) {
            const newRow = row + dRow;
            const newCol = col + dCol;

            if (this.isValidSquare(newRow, newCol) &&
                (!this.board[newRow][newCol] || this.board[newRow][newCol].color !== color)) {
                moves.push({ row: newRow, col: newCol });
            }
        }

        return moves;
    }

    isValidSquare(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece || piece.color !== this.currentTurn) return false;

        // Check if the move is in the possible moves list
        return this.possibleMoves.some(move => move.row === toRow && move.col === toCol);
    }

    isValidSquareMove(piece, fromRow, fromCol, toRow, toCol) {
        // Basic boundary check
        if (!this.isValidSquare(toRow, toCol)) return false;

        // Check if target square has a piece of the same color
        const targetPiece = this.board[toRow][toCol];
        if (targetPiece && targetPiece.color === piece.color) return false;

        return true;
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];

        // Clear previous last move highlights
        if (this.lastMove) {
            const fromSquare = document.querySelector(`[data-row="${this.lastMove.from.row}"][data-col="${this.lastMove.from.col}"]`);
            const toSquare = document.querySelector(`[data-row="${this.lastMove.to.row}"][data-col="${this.lastMove.to.col}"]`);
            if (fromSquare) fromSquare.classList.remove('last-move');
            if (toSquare) toSquare.classList.remove('last-move');
        }

        // Store move for history
        this.moveHistory.push({
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: piece,
            capturedPiece: capturedPiece
        });

        // Set current move as last move
        this.lastMove = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol }
        };

        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Handle pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.promotePawn(toRow, toCol);
        }

        // Add captured piece to display
        if (capturedPiece) {
            this.capturedPieces[capturedPiece.color].push(capturedPiece);
        }

        // Switch turns
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';

        this.deselectSquare();
        this.renderBoard();
        this.updateGameStatus();
    }

    promotePawn(row, col) {
        // For simplicity, always promote to queen
        this.board[row][col].type = 'queen';
    }

    updateCapturedPieces() {
        const whiteCaptured = document.getElementById('white-captured');
        const blackCaptured = document.getElementById('black-captured');

        whiteCaptured.innerHTML = '';
        blackCaptured.innerHTML = '';

        this.capturedPieces.black.forEach(piece => {
            const pieceSymbol = this.pieceImages[`${piece.color}-${piece.type}`];

            if (pieceSymbol.startsWith('http')) {
                const pieceElement = document.createElement('img');
                pieceElement.className = 'captured-piece';
                pieceElement.src = pieceSymbol;
                pieceElement.onerror = () => {
                    pieceElement.style.display = 'none';
                    const textElement = document.createElement('div');
                    textElement.className = 'captured-piece-text';
                    textElement.textContent = this.getTextSymbol(piece);
                    whiteCaptured.appendChild(textElement);
                };
                whiteCaptured.appendChild(pieceElement);
            } else {
                const pieceElement = document.createElement('div');
                pieceElement.className = 'captured-piece-text';
                pieceElement.textContent = pieceSymbol;
                whiteCaptured.appendChild(pieceElement);
            }
        });

        this.capturedPieces.white.forEach(piece => {
            const pieceSymbol = this.pieceImages[`${piece.color}-${piece.type}`];

            if (pieceSymbol.startsWith('http')) {
                const pieceElement = document.createElement('img');
                pieceElement.className = 'captured-piece';
                pieceElement.src = pieceSymbol;
                pieceElement.onerror = () => {
                    pieceElement.style.display = 'none';
                    const textElement = document.createElement('div');
                    textElement.className = 'captured-piece-text';
                    textElement.textContent = this.getTextSymbol(piece);
                    blackCaptured.appendChild(textElement);
                };
                blackCaptured.appendChild(pieceElement);
            } else {
                const pieceElement = document.createElement('div');
                pieceElement.className = 'captured-piece-text';
                pieceElement.textContent = pieceSymbol;
                blackCaptured.appendChild(pieceElement);
            }
        });
    }

    updateGameStatus() {
        const turnElement = document.getElementById('current-turn');

        // Clear previous check highlights
        document.querySelectorAll('.king-in-check').forEach(square => {
            square.classList.remove('king-in-check');
        });

        if (this.gameState === 'checkmate') {
            const winner = this.currentTurn === 'white' ? 'Black' : 'White';
            turnElement.textContent = `Checkmate! ${winner} wins!`;
        } else if (this.gameState === 'stalemate') {
            turnElement.textContent = 'Stalemate! Game is a draw.';
        } else if (this.isInCheck(this.currentTurn)) {
            turnElement.textContent = `${this.currentTurn.charAt(0).toUpperCase() + this.currentTurn.slice(1)} is in check!`;
            this.highlightKingInCheck(this.currentTurn);
        } else {
            turnElement.textContent = `${this.currentTurn.charAt(0).toUpperCase() + this.currentTurn.slice(1)}'s turn`;
        }
    }

    highlightKingInCheck(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    const kingSquare = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    if (kingSquare) {
                        kingSquare.classList.add('king-in-check');
                    }
                    break;
                }
            }
        }
    }

    isInCheck(color) {
        // Find king position
        let kingPos = null;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingPos = { row, col };
                    break;
                }
            }
            if (kingPos) break;
        }

        if (!kingPos) return false;

        // Check if any opponent piece can attack the king
        const opponentColor = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = this.getPossibleMoves(piece, row, col);
                    if (moves.some(move => move.row === kingPos.row && move.col === kingPos.col)) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    resetGame() {
        this.board = this.initializeBoard();
        this.currentTurn = 'white';
        this.selectedSquare = null;
        this.possibleMoves = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameState = 'playing';
        this.moveHistory = [];
        this.lastMove = null;

        this.renderBoard();
        this.updateGameStatus();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
