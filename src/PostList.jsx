import { useState, useEffect } from 'react';
import './global.css';

function PostList() {
  const [userId, setUserId] = useState('1'); // Lưu Id của user đang chọn (1-10)
  const [data, setData] = useState(null);     // Lưu object chứa cả { user, posts }
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Đảm bảo khi đổi Id không bị lộ dữ liệu cũ
    setData(null);
    setIsLoading(true);
    setError(null);

    // Công cụ hủy request khi unmount hoặc đổi Id
    const controller = new AbortController(); // hàm này dùng để cancel request 
    const { signal } = controller;

    const fetchUserAndPosts = async () => {
      try {
        // Gọi song song hai API bằng Promise.all với tín hiệu hủy signal
        const [userResponse, postsResponse] = await Promise.all([
          fetch(`https://jsonplaceholder.typicode.com/users/${userId}`, { signal }),
          fetch(`https://jsonplaceholder.typicode.com/posts?userId=${userId}`, { signal })
        ]);

        if (!userResponse.ok || !postsResponse.ok) {
          throw new Error('Không thể lấy dữ liệu từ hệ thống!');
        }

        const userData = await userResponse.json();
        const postsData = await postsResponse.json();

        // Cập nhật gộp cả thông tin tác giả và danh sách bài viết vào 1 State duy nhất
        setData({
          author: userData,
          posts: postsData
        });
      } catch (err) {
        // Bỏ qua lỗi do chính hành động Abort gây ra để tránh log nhầm lỗi
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        // Chỉ tắt loading nếu request này không bị hủy giữa chừng
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchUserAndPosts();

    // Cleanup function
    return () => {
      controller.abort(); // Phát tín hiệu hủy request đang chạy ngầm lên trình duyệt
    };
  }, [userId]); // Cứ đổi Id là tự động kích hoạt fetch lại từ đầu!

  return (
    <div className="post-container">
      <div className="post-header">
        <h3>Quản lý bài viết hệ thống</h3>
        {/* Dropdown chọn lựa UserId từ 1 đến 10 */}
        <select 
          value={userId} 
          onChange={(e) => setUserId(e.target.value)}
          className="user-select"
        >
          {[...Array(10)].map((_, i) => (
            <option key={i + 1} value={i + 1}>User {i + 1}</option>
          ))}
        </select>
      </div>

      {/* Render theo 3 trạng thái */}
      {isLoading && <div className="status-message loading">Đang đồng bộ hóa dữ liệu của User {userId}...</div>}
      
      {error && <div className="status-message error">Lỗi hệ thống: {error}</div>}

      {data && (
        <div className="post-content">
          <div className="author-info">
            <h4>Tác giả: {data.author.name}</h4>
            <p>Email: {data.author.email} | Công ty: {data.author.company?.name}</p>
          </div>
          <ul className="posts-list">
            {data.posts.map(post => (
              <li key={post.id} className="post-item">
                <h5>{post.title}</h5>
                <p>{post.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default PostList;