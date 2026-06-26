import { useState, useEffect } from 'react';
import PostList from './PostList';
import './global.css'; 

function App() {
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos-react-project'); // Lấy dữ liệu từ local storage khi khởi tạo lần đầu
    return savedTodos ? JSON.parse(savedTodos) : []; // Nếu phát hiện phần tử thì trả về mảng, nếu không thì trả về mảng rỗng
  }); // Hàm khởi tạo chỉ chạy một lần, sau đó sẽ không cần phải chọc vào localStorage để lấy dữ liệu nữa
  
  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState('all'); // các trạng thái: 'all', 'active', 'done'

  // Cứ mỗi khi mảng todos thay đổi, lưu ngay bản sao mới vào ổ cứng
  useEffect(() => {
    localStorage.setItem('todos-react-project', JSON.stringify(todos)); //Sử dụng useEffect để đảm bảo khi mọi dữ liệu đã tính toán xong xuôi rồi mới lưu
  }, [todos]); // Ở đây useEffect sẽ có hàm phụ thuộc là todos

  // Thêm công việc vào list
  const handleAddTodo = (e) => {
    e.preventDefault(); // Chặn reload trang mặc định của form HTML
    if (!inputText.trim()) return alert('Vui lòng nhập nội dung công việc!'); // Nếu không nhập gì vào ô input mà nhấn "Thêm" thì sẽ có thông báo

    const newTodo = {
      id: Date.now(), // Tạo ID độc nhất dựa trên mốc thời gian
      text: inputText,
      done: false // Công việc mới mặc định là chưa xong
    };

    // Dùng Spread để tạo mảng mới
    setTodos([...todos, newTodo]);
    setInputText(''); // Xóa trắng ô input sau khi thêm thành công nhưng state vẫn phải đợi lần render tới mới cập nhật.
  };

  // Xóa công việc
  const handleDeleteTodo = (id) => {
    // Thuật toán filter lọc ra một mảng mới không chứa phần tử có ID này
    // Về bản chất xóa phần tử chính là tạo ra mảng mới KHÔNG chứa phần tử có id tương ứng
    setTodos(todos.filter(t => t.id !== id));
  };

  // Click vào thẻ việc để đổi trạng thái
  const handleToggleDone = (id) => {
    // Duyệt qua mảng, nếu trùng ID thì clone object đó ra và đảo thuộc tính 'done'
    setTodos(todos.map(t => 
      t.id === id ? { ...t, done: !t.done } : t
    ));
  };

  // Lọc dữ liệu trước khi Render
  // Việc tính toán này chạy trực tiếp ngay trước khi return, không làm thay đổi mảng gốc todos
  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.done; // Lọc những việc đang làm
    if (filter === 'done') return t.done; // Lọc những việc đã xong
    return true; // 'all' thì trả về hết
  });
  
  return (
    <div className="workspace-wrapper">
      <div className="todo-container">
        <h2 className="todo-title">Nhiệm Vụ Trong Ngày</h2>

        {/* Form nhập sự kiện, ta gán onSubmit vào form để khi người dùng nhập và ấn Enter là được, không cần phải click chuột vào nút */}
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

        {/* Thanh công cụ (navigation) chuyển đổi bộ lọc */}
        <div className="filter-bar">
          <button 
            className={`btn btn-filter ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Tất cả
          </button>
          <button 
            className={`btn btn-filter ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Đang làm
          </button>
          <button 
            className={`btn btn-filter ${filter === 'done' ? 'active' : ''}`}
            onClick={() => setFilter('done')}
          >
            Đã xong
          </button>
        </div>

        {/* Danh sách Todo List hiển thị ra màn hình */}
        <ul className="todo-list">
          {filteredTodos.map(t => (
            <li key={t.id} className="todo-item">
              <span
                className={`todo-text ${t.done ? 'done' : ''}`}
                onClick={() => handleToggleDone(t.id)} // Khi click gọi hàm handleToggleDone, truyền vào tham số t.id
              >
                {t.text}
              </span> {/* Sử dụng thẻ span để nút xóa thẻ việc được đặt ngay cạnh cùng hàng */}
              <button 
                className="btn btn-danger" 
                onClick={() => handleDeleteTodo(t.id)} // Khi click gọi hàm handleDeleteTodo, truyền vào tham số t.id
              >
                Xóa
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* Component hiển thị danh sách bài viết lấy từ API */}
      <PostList />
    </div>
  );
}

export default App;