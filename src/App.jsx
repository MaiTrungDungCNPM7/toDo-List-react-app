import { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useDebounce } from './hooks/useDebounce';
import PostList from './PostList';
import './global.css'; // Tham chiếu từ file css của dự án

function App() {
  // Custom Hooks
  const [todos, setTodos] = useLocalStorage('todos-react-project', []);
  
  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState('all'); // các trạng thái: 'all', 'active', 'done'
  
  // State quản lý giá trị gõ tức thời ở ô tìm kiếm
  const [searchTerm, setSearchTerm] = useState('');
  // useDebounce: Trì hoãn 400ms sau khi người dùng dừng gõ mới cập nhật biến này
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  // Thêm công việc vào list
  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return alert('Vui lòng nhập nội dung công việc!');

    const newTodo = {
      id: Date.now(),
      text: inputText,
      done: false
    };

    setTodos([...todos, newTodo]);
    setInputText('');
  };

  // Xóa công việc
  const handleDeleteTodo = (id) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  // Đổi trạng thái việc làm
  const handleToggleDone = (id) => {
    setTodos(todos.map(t => 
      t.id === id ? { ...t, done: !t.done } : t
    ));
  };

  // Lọc dữ liệu trước khi Render (Derived State kết hợp cả bộ lọc và thanh tìm kiếm đã debounce)
  const filteredTodos = todos.filter(t => {
    // 1. Lọc theo trạng thái Đang làm / Đã xong
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  }).filter(t => {
    // Lọc tiếp theo từ khóa tìm kiếm đã được Debounce một cách an toàn
    return t.text.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
  });
  
  // Monitor xem debouncedSearchTerm cập nhật thế nào trên F12 Console
  useEffect(() => {
    if (debouncedSearchTerm) {
      console.log(`[Debounced Search] Tiến hành lọc cho từ khóa: "${debouncedSearchTerm}"`);
    }
  }, [debouncedSearchTerm]);

  return (
    <div className="workspace-wrapper">
      <div className="todo-container">
        <h2 className="todo-title">Nhiệm Vụ Trong Ngày</h2>

        {/* Thanh tìm kiếm */}
        <div style={{ marginBottom: '15px' }}>
          <input
            type="text"
            className="todo-input"
            placeholder="Tìm kiếm task..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ borderColor: '#cbd5e0', background: '#f7fafc' }}
          />
        </div>

        {/* Form nhập sự kiện thêm mới */}
        <form onSubmit={handleAddTodo} className="todo-form">
          <input
            type="text"
            className="todo-input"
            placeholder="Bạn cần làm gì hôm nay?..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Thêm</button>
        </form> 

        {/* Thanh công cụ chuyển đổi bộ lọc */}
        <div className="filter-bar">
          <button className={`btn btn-filter ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Tất cả</button>
          <button className={`btn btn-filter ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Đang làm</button>
          <button className={`btn btn-filter ${filter === 'done' ? 'active' : ''}`} onClick={() => setFilter('done')}>Đã xong</button>
        </div>

        {/* Danh sách Todo List hiển thị ra màn hình */}
        <ul className="todo-list">
          {filteredTodos.length === 0 ? (
            <li style={{ color: '#a0aec0', textAlign: 'center', fontStyle: 'italic', padding: '10px 0' }}>Không tìm thấy nhiệm vụ nào</li>
          ) : (
            filteredTodos.map(t => (
              <li key={t.id} className="todo-item">
                <span className={`todo-text ${t.done ? 'done' : ''}`} onClick={() => handleToggleDone(t.id)}>
                  {t.text}
                </span>
                <button className="btn btn-danger" onClick={() => handleDeleteTodo(t.id)}>Xóa</button>
              </li>
            ))
          )}
        </ul> 
      </div>
      {/* Component hiển thị danh sách bài viết lấy từ API */}
        <PostList />
    </div>
  );
}

export default App;