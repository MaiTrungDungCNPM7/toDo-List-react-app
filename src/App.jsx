import { useState } from 'react'
import './App.css'

function App() {
  let count = 0; // Biến JavaScript thuần

  const handleClick = () => {
    count = count + 1;
    console.log("Giá trị count hiện tại:", count);
  };

  return (
    <div className="card">
      <h2>Bộ đếm: {count}</h2>
      <button onClick={handleClick}>Tăng số</button>
    </div>
  );
}

export default App
