import axios from "axios";
// Các service dùng chung api này. VITE_API_URL được khai báo trong file env của frontend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || import.meta.env.VITE_API_URL_LOCAL || "http://localhost:3000",
  // Báo cho backend biết phần thân của request mặc định có dạng JSON.
  headers: { "Content-Type": "application/json" },
  // Cho phép trình duyệt gửi cookie đến backend, kể cả khi frontend chạy ở cổng khác.
  // API làm mới token dùng refresh cookie này.
  withCredentials: true,
});

// null khi rảnh. Khi đang làm mới token, biến này giữ kết quả đang chờ để nhiều request cùng dùng.
let pendingRefresh = null;

// previousToken là access token trong sessionStorage lúc bắt đầu làm mới.
async function refreshAccessToken(previousToken) {
  try {
    const { data } = await api.post("/auth/refresh");
    // Trong lúc chờ, người dùng có thể đã đăng xuất hoặc đổi tài khoản. Khi đó bỏ kết quả cũ.
    if (sessionStorage.getItem("accessToken") !== previousToken) return;
    // Lưu token mới cho các request sau và báo AuthContext cập nhật state qua event.detail.accessToken.
    sessionStorage.setItem("accessToken", data.accessToken);
    window.dispatchEvent(new CustomEvent("auth:refreshed", { detail: { accessToken: data.accessToken } }));
    return data.accessToken;
  } catch (error) {
    // Nếu backend từ chối làm mới và đây vẫn là phiên ban đầu, xóa phiên rồi báo AuthContext.
    // Lỗi mạng hoặc lỗi máy chủ (5xx) vẫn được trả về nhưng người dùng giữ phiên để thử lại.
    if ([400, 401, 403].includes(error.response?.status) && sessionStorage.getItem("accessToken") === previousToken) {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw error;
  } finally {
    // Chạy cả khi thành công lẫn khi lỗi, để lần sau có thể bắt đầu một lượt làm mới khác.
    pendingRefresh = null;
  }
}

// 1. Trước mỗi lần gửi, Axios đưa cấu hình request (URL, headers, ...) vào đây.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");

  // Gửi access token qua header Authorization. Riêng /auth/refresh dùng cookie ở trên.
  if (token && config.url !== "/auth/refresh") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config; // Axios tiếp tục gửi request với cấu hình này.
});

// 2. Sau khi nhận phản hồi, Axios gọi hàm đầu nếu thành công hoặc hàm thứ hai nếu có lỗi.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config; // Cấu hình của request bị lỗi, dùng để gửi lại đúng request đó.
    const token = sessionStorage.getItem("accessToken");
    // Chỉ thử làm mới khi có phiên và backend trả 401. Lỗi mạng có thể thiếu response.
    // Bỏ qua các API /auth/ để lỗi đăng nhập hay lỗi refresh không kích hoạt refresh lần nữa.
    if (error.response?.status !== 401 || !config || config._retry || !token || config.url?.startsWith("/auth/")) {
      throw error;
    }

    config._retry = true; // Đánh dấu để mỗi request chỉ được gửi lại một lần.

    try {
      // ??= chỉ gọi hàm bên phải nếu pendingRefresh đang null hoặc undefined.
      // Nếu 3 request cùng gặp 401 khi đang refresh, cả 3 cùng chờ một kết quả ở dòng await.
      pendingRefresh ??= refreshAccessToken(token);
      const refreshed = await pendingRefresh;
      // Chỉ gửi lại nếu token vừa nhận vẫn thuộc phiên hiện tại.
      if (!refreshed || refreshed !== sessionStorage.getItem("accessToken")) throw error;
    } catch {
      // Trả lỗi 401 của request ban đầu cho nơi gọi API khi không thể dùng token mới.
      throw error;
    }
    // 3. Gửi lại request ban đầu. Interceptor ở bước 1 tự gắn access token mới.
    return api(config);
  },
);

export default api; // Các service import api để dùng chung cấu hình và hai interceptor.
