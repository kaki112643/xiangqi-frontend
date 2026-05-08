import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';
const socket = io(BACKEND_URL);

function App() {
  const[roomId, setRoomId] = useState('');
  const[inRoom, setInRoom] = useState(false);
  const[board, setBoard] = useState([]);
  const [role, setRole] = useState(null);
  const[turn, setTurn] = useState('red');
  const [selectedPiece, setSelectedPiece] = useState(null);
  const[message, setMessage] = useState('部屋を作成または参加してください');

  useEffect(() => {
    socket.on('roomJoined', (data) => {
      setRole(data.role);
      setBoard(data.board);
      setTurn(data.turn);
      setInRoom(true);
      setMessage(`あなたは「${data.role === 'red' ? '紅' : '黒'}」です。相手を待っています...`);
    });

    socket.on('gameStart', (msg) => {
      setMessage(msg);
    });

    socket.on('boardUpdate', (data) => {
      setBoard(data.board);
      setTurn(data.turn);
      setSelectedPiece(null);
    });

    return () => socket.off();
  },[]);

  const joinRoom = () => {
    if (roomId.trim()) {
      socket.emit('joinRoom', roomId);
    }
  };

  const handleCellClick = (r, c) => {
    if (turn !== role) return;

    const piece = board[r][c];

    if (selectedPiece) {
      if (piece && piece.p === role) {
        setSelectedPiece({ r, c });
      } else {
        socket.emit('makeMove', {
          roomId,
          from: selectedPiece,
          to: { row: r, col: c }
        });
      }
    } else {
      if (piece && piece.p === role) {
        setSelectedPiece({ r, c });
      }
    }
  };

  if (!inRoom) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '15px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
          <h1 style={{ color: '#d90429' }}>天天風オンライン象棋</h1>
          <p>同じ部屋名を入力して対戦しよう</p>
          <input 
            type="text" 
            placeholder="ルーム名 (例: room1)" 
            value={roomId} 
            onChange={(e) => setRoomId(e.target.value)}
            style={{ padding: '10px', fontSize: '18px', width: '200px', marginRight: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
          />
          <button onClick={joinRoom} style={{ padding: '10px 20px', fontSize: '18px', background: '#2b2d42', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            入室 / 作成
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '50px', minHeight: '100vh', background: '#f0f0f0' }}>
      <div style={{ background: '#333', color: 'white', padding: '10px 20px', borderRadius: '20px', marginBottom: '20px' }}>
        ルーム: {roomId} | 手番: {turn === 'red' ? '紅' : '黒'} | {message}
      </div>
      
      <div className="board-container">
        {board.map((row, r) => (
          <div key={r} className="row">
            {row.map((cell, c) => (
              <div 
                key={c} 
                className={`cell ${selectedPiece?.r === r && selectedPiece?.c === c ? 'selected' : ''}`}
                onClick={() => handleCellClick(r, c)}
              >
                {cell && (
                  <div className={`piece ${cell.p === 'red' ? 'red' : 'black'}`}>
                    {cell.c}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;