# Chess Game

A fully functional, visually clean chess game built with HTML, CSS, and JavaScript.

## Features

- **Clean Modern Design**: Beautiful gradient background with glass-morphism effects
- **Complete Chess Rules**: All pieces move according to standard chess rules
- **Visual Feedback**: Selected squares and possible moves are highlighted
- **Captured Pieces Display**: Separate displays show captured pieces for each player
- **Turn Management**: Clear indication of whose turn it is
- **Drag & Drop**: Intuitive piece movement with drag and drop support
- **Check Detection**: Game detects when a king is in check
- **Responsive Design**: Works well on different screen sizes

## Running the Game

### Option 1: Direct File Opening (Simplest)
1. Simply open `index.html` directly in your web browser by double-clicking the file
2. All features will work immediately!

### Option 2: Local Server (Recommended for full functionality)

#### Python 3 (Most Common)
```bash
# Navigate to the chess-game directory
cd /path/to/chess-game

# Run the server on port 8000
python3 -m http.server 8000

# Or use a different port if 8000 is busy
python3 -m http.server 8080
```

#### Python 2 (if Python 3 is not available)
```bash
python -m SimpleHTTPServer 8000
```

#### Node.js (if you have Node.js installed)
```bash
# Install http-server globally (one time)
npm install -g http-server

# Run the server
http-server

# Or specify a port
http-server -p 8080
```

#### PHP (if you have PHP installed)
```bash
php -S localhost:8000
```

#### Ruby (if you have Ruby installed)
```bash
ruby -run -e httpd . -p 8000
```

#### Using VS Code Live Server Extension
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"
3. The game will open in your default browser

### Accessing the Game
Once the server is running, open your web browser and navigate to:
- `http://localhost:8000` (or whichever port you chose)
- `http://127.0.0.1:8000`

## How to Play

1. **Starting the Game**: Open `index.html` in a web browser or run a local server
2. **Moving Pieces**:
   - Click on a piece to select it (your pieces only)
   - Click on a highlighted square to move the piece
   - Or drag and drop pieces to their destination
3. **Objective**: Capture the opponent's king to win (checkmate)
4. **New Game**: Click the "New Game" button to reset the board

## Game Rules

- **White moves first**
- **Pieces move according to standard chess rules**:
  - Pawns: Move forward one square, capture diagonally
  - Rooks: Move horizontally/vertically any number of squares
  - Knights: Move in an L-shape (2+1 squares)
  - Bishops: Move diagonally any number of squares
  - Queen: Combines rook and bishop movement
  - King: Move one square in any direction
- **Special Rules**:
  - Pawn promotion (automatically promotes to queen)
  - Check detection
  - Captured pieces are displayed separately for each player

## Technical Details

- **Frontend**: HTML5, CSS3, ES6 JavaScript
- **Chess Pieces**: Unicode chess symbols with Chess.com Neo theme images as enhancement
- **Architecture**: Object-oriented design with ChessGame class
- **Fallback System**: Automatically falls back to text symbols if images fail to load
- **Responsive**: Mobile-friendly design with adaptive layouts

## File Structure

```
chess-game/
├── index.html      # Main HTML file
├── styles.css      # CSS styling
├── script.js       # Game logic
└── README.md       # This file
```

## Browser Support

Works in all modern browsers that support:
- ES6 JavaScript features
- CSS Grid and Flexbox
- HTML5 Drag and Drop API

## Future Enhancements

Potential improvements could include:
- Checkmate and stalemate detection
- Castling and en passant moves
- Move history and undo functionality
- AI opponent
- Game save/load functionality
- Sound effects
- Different chess piece themes

## Credits

- **Chess piece symbols**: Unicode chess symbols for reliable display
- **Chess piece images**: Chess.com (Neo theme) - used as enhancement when available
- **Design inspiration**: Modern web design principles with glass-morphism effects
- **Icons & Symbols**: Standard Unicode chess piece symbols (♔♕♖♗♘♙♚♛♜♝♞♟)

---

**Made with ❤️ using SONIC AI**

Enjoy playing chess!
