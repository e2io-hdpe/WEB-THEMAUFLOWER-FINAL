// ==========================================
// CẤU HÌNH API
// ==========================================
const API_BASE_URL = "https://69dd296e84f912a26404d94f.mockapi.io";
// ==========================================
// 1. QUẢN LÝ ĐĂNG NHẬP / ĐĂNG XUẤT VỚI API
// ==========================================
const userIconBtn = document.getElementById("userIconBtn");
const userMenu = document.getElementById("userMenu");
const regModal = document.getElementById("registerModal");
const logModal = document.getElementById("loginModal");

// Đóng mở Menu User
userIconBtn.onclick = (e) => { userMenu.classList.toggle("active"); e.stopPropagation(); };
document.addEventListener("click", (e) => { if (!userIconBtn.contains(e.target) && !userMenu.contains(e.target)) userMenu.classList.remove("active"); });

document.getElementById("menuRegBtn").onclick = (e) => { e.preventDefault(); regModal.classList.add("show"); userMenu.classList.remove("active"); };
document.getElementById("menuLoginBtn").onclick = (e) => { e.preventDefault(); logModal.classList.add("show"); userMenu.classList.remove("active"); };
document.getElementById("goLogin").onclick = (e) => { e.preventDefault(); regModal.classList.remove("show"); logModal.classList.add("show"); };
document.getElementById("goRegister").onclick = (e) => { e.preventDefault(); logModal.classList.remove("show"); regModal.classList.add("show"); };

// ======================
// 2. ĐĂNG KÝ TÀI KHOẢN
// ======================
window.thucHienDangKy = async function() {
    let name = document.getElementById("regName").value.trim();
    let username = document.getElementById("regUsername").value.trim();
    let pass = document.getElementById("regPass").value.trim();
    let msg = document.getElementById("regMessage");

    if(!name || !username || !pass) { msg.style.color = "red"; msg.innerText = "Vui lòng nhập đủ thông tin!"; return; }

    msg.style.color = "blue";
    msg.innerText = "⏳ Đang xử lý đăng ký...";

    try {
        // Hỏi MockAPI xem có nick này chưa
        let checkRes = await fetch(`${API_BASE_URL}/users?username=${username}`);

        // Nếu MockAPI trả về 200 OK -> Có nick trùng!
        if(checkRes.ok) {
            let checkData = await checkRes.json();
            if(checkData.length > 0) {
                msg.style.color = "red";
                msg.innerText = "❌ Tên đăng nhập này đã có người sử dụng!";
                return;
            }
        }
        
        // CÒN NẾU MOCKAPI BÁO LỖI 404 -> NGHĨA LÀ NICK NÀY CHƯA AI XÀI -> ĐĂNG KÝ NGAY!
        let response = await fetch(`${API_BASE_URL}/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: username, password: pass })
        });

        if (response.ok) {
            msg.style.color = "green";
            msg.innerText = "✅ Đăng ký thành công! Đang chuyển qua đăng nhập...";
            setTimeout(() => {
                regModal.classList.remove('show');
                logModal.classList.add('show');
                document.getElementById("logEmail").value = username;
                document.getElementById("logPass").value = pass;
                msg.innerText = ""; 
            }, 1500);
        } else {
            msg.style.color = "red"; msg.innerText = "❌ Đăng ký thất bại. Vui lòng thử lại!";
        }
    } catch (error) {
        msg.style.color = "red"; msg.innerText = "❌ Không thể kết nối tới Server!";
    }
}

// ==========================================
// 3. ĐĂNG NHẬP & ĐĂNG XUẤT
// ==========================================
window.thucHienDangNhap = async function() {
    let username = document.getElementById("logEmail").value.trim();
    let pass = document.getElementById("logPass").value.trim();
    let msg = document.getElementById("logMessage");
    let btnLogin = document.getElementById("btnLoginApi");

    if(!username || !pass) { msg.innerText = "Vui lòng nhập đủ thông tin!"; return; }

    btnLogin.innerText = "Đang đăng nhập...";
    btnLogin.disabled = true;

    try {
        let response = await fetch(`${API_BASE_URL}/users?username=${username}&password=${pass}`);

        // Nếu MockAPI báo ra 404 thì báo Sai tài khoản
        if (response.status === 404) {
            msg.innerText = "❌ Sai tài khoản hoặc mật khẩu!";
        } 
        else if (response.ok) {
            let data = await response.json();
            if (data.length > 0) { 
                localStorage.setItem("userToken", "token-mockapi"); 
                localStorage.setItem("currentUser", username);
                
                logModal.classList.remove("show");
                msg.innerText = "";
                alert("Đăng nhập thành công! Chào mừng " + username);
                
                capNhatHeaderSauLogin();
                layDanhSachSanPhamTuAPI();
            } else {
                msg.innerText = "❌ Sai tài khoản hoặc mật khẩu!";
            }
        } 
        else {
            msg.innerText = "❌ Lỗi hệ thống Server!";
        }
    } catch (error) {
        msg.innerText = "❌ Mất kết nối mạng!";
    } finally {
        btnLogin.innerText = "Đăng nhập";
        btnLogin.disabled = false;
    }
}

// ĐĂNG XUẤT XÓA TOKEN AN TOÀN
document.getElementById("menuLogoutBtn").onclick = function(e) {
    e.preventDefault();
    localStorage.removeItem("currentUser");
    localStorage.removeItem("userToken");
    capNhatHeaderSauLogin();
    userMenu.classList.remove("active");
    document.getElementById('productGrid').innerHTML = '<p style="text-align: center; width: 100%;">Vui lòng đăng nhập để xem sản phẩm!</p>';
}

function capNhatHeaderSauLogin() {
    let user = localStorage.getItem("currentUser");
    if(user) {
        document.getElementById("menuUsername").style.display = "block";
        document.getElementById("menuUsername").innerText = "Xin chào, " + user;
        document.getElementById("menuLoginBtn").style.display = "none";
        document.getElementById("menuRegBtn").style.display = "none";
        document.getElementById("menuLogoutBtn").style.display = "block";
    } else {
        document.getElementById("menuUsername").style.display = "none";
        document.getElementById("menuLoginBtn").style.display = "block";
        document.getElementById("menuRegBtn").style.display = "block";
        document.getElementById("menuLogoutBtn").style.display = "none";
    }
}

// ==========================================
// 2. GỌI API LẤY DANH SÁCH SẢN PHẨM & RENDER
// ==========================================
async function layDanhSachSanPhamTuAPI() {
    let token = localStorage.getItem("userToken");
    const grid = document.getElementById('productGrid');

    if(!token) {
        grid.innerHTML = '<p style="text-align: center; width: 100%; color: #d63384; font-weight: bold;">🔒 Hãy đăng nhập để hệ thống tải danh sách hoa nhé!</p>';
        return;
    }

    grid.innerHTML = '<p style="text-align: center; width: 100%;">⏳ Đang tải dữ liệu từ Server Windy Store...</p>'; // Hiệu ứng loading

    try {
        let response = await fetch(`${API_BASE_URL}/products`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${token}` } // Gửi kèm Token để xác thực
        });

        if (!response.ok) throw new Error("Token hết hạn hoặc lỗi Server");

        let products = await response.json();
        // LƯU DATA VÀO BIẾN TOÀN CỤC ĐỂ LÀM TÍNH NĂNG TÌM KIẾM CHO NHANH
        window.khoHoaGlobal = products;
        grid.innerHTML = ''; // Xóa loading
        
        // Nếu Server không có dữ liệu
        if(products.length === 0) {
            grid.innerHTML = '<p style="text-align: center; width: 100%;">Kho hàng đang trống. Hãy dùng "Code bí mật" để bơm hoa vào!</p>';
            return;
        }

        // Đổ dữ liệu từ API ra HTML
        products.forEach(p => {
            let catId = p.category_id || "hoa-bo";
            let hinhAnh = p.image || "https://images.pexels.com/photos/36431078/pexels-photo-36431078.jpeg";
            let giaTien = p.price ? p.price.toLocaleString('vi-VN') : "0";

            grid.innerHTML += `
                <div class="card" data-category="${catId}">
                    <img src="${hinhAnh}" alt="${p.name}" style="cursor:pointer" onclick="openDetailAPI('${p.name}', '${giaTien}', '${hinhAnh}')">
                    <h3 style="cursor:pointer" onclick="openDetailAPI('${p.name}', '${giaTien}', '${hinhAnh}')">${p.name}</h3>
                    <p class="price">${giaTien} VNĐ</p>
                    <button class="btn-buy" onclick="addToCartAPI('${p.name}', '${giaTien} VNĐ', '${hinhAnh}')">Thêm vào giỏ</button>
                </div>
            `;
        });
    } catch (error) {
        console.error("Lỗi:", error);
        grid.innerHTML = '<p style="text-align: center; width: 100%; color:red;">❌ Phiên đăng nhập hết hạn. Vui lòng đăng xuất và đăng nhập lại!</p>';
    }
}

// Chạy tự động khi F5 trang (Kiểm tra xem có đang giữ đăng nhập không)
window.onload = function() {
    capNhatHeaderSauLogin();
    layDanhSachSanPhamTuAPI();
};

// ==========================================
// 3. CHI TIẾT SẢN PHẨM & GIỎ HÀNG (Dùng cho data động)
// ==========================================
const productModal = document.getElementById("productDetailModal");

window.openDetailAPI = function(name, price, img) {
    document.getElementById("detailImg").src = img;
    document.getElementById("detailTitle").innerText = name;
    document.getElementById("detailPrice").innerText = price + " VNĐ";
    document.getElementById("detailQty").value = 1;
    productModal.classList.add("show");
};

window.closeProductModal = function() { productModal.classList.remove("show"); }
productModal.addEventListener("click", function(e) { if (e.target === productModal) closeProductModal(); });

// LOGIC GIỎ HÀNG
let danhSachGioHang = []; 
const cartBadge = document.getElementById('cartBadge');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotal = document.getElementById('cartTotal');

function capNhatGiaoDienGioHang() {
    cartBadge.textContent = danhSachGioHang.length;
    cartItemsList.innerHTML = '';
    let tongTien = 0;

    if (danhSachGioHang.length === 0) {
        cartItemsList.innerHTML = '<p style="text-align: center; color: #999; margin-top: 50px;">Giỏ hàng đang trống 🌸</p>';
        cartTotal.innerText = "0"; return; 
    }

    danhSachGioHang.forEach(function(sp, viTri) {
        tongTien += parseInt(sp.gia.replace(/\D/g, ''));
        cartItemsList.innerHTML += `
            <div class="cart-item">
                <img src="${sp.hinhAnh}" style="width:50px; border-radius:5px;">
                <div class="cart-item-info">
                    <h4 style="font-size:13px; margin:0">${sp.ten}</h4><p style="color:#d63384; font-weight:bold; margin:0">${sp.gia}</p>
                    <button class="btn-remove" style="color:red; background:none; border:none; cursor:pointer" onclick="xoaKhoiGioHang(${viTri})">Xóa</button>
                </div>
            </div>`;
    });
    cartTotal.innerText = tongTien.toLocaleString('vi-VN');
}

window.xoaKhoiGioHang = function(viTri) { danhSachGioHang.splice(viTri, 1); capNhatGiaoDienGioHang(); };

window.addToCartAPI = function(name, price, img) {
    danhSachGioHang.push({ ten: name, gia: price, hinhAnh: img });
    capNhatGiaoDienGioHang();
    cartBadge.style.transform = "scale(1.5)"; setTimeout(() => { cartBadge.style.transform = "scale(1)"; }, 200);
}

window.addDetailToCart = function() {
    let title = document.getElementById("detailTitle").innerText;
    let price = document.getElementById("detailPrice").innerText;
    let img = document.getElementById("detailImg").src;
    let qty = parseInt(document.getElementById("detailQty").value);
    for(let i=0; i<qty; i++) addToCartAPI(title, price, img);
    closeProductModal(); alert(`Đã thêm ${qty} bó ${title} vào giỏ!`);
}

// Bật tắt Giỏ hàng
document.getElementById("cartIconBtn").onclick = () => { document.getElementById("cartSidebar").classList.add("open"); document.getElementById("cartOverlay").classList.add("show"); };
document.getElementById("closeCartBtn").onclick = document.getElementById("cartOverlay").onclick = () => { document.getElementById("cartSidebar").classList.remove("open"); document.getElementById("cartOverlay").classList.remove("show"); };

// HIỆU ỨNG CUỘN & LỌC DANH MỤC
document.querySelector(".hero .btn-main").onclick = () => document.getElementById("featured-products").scrollIntoView({ behavior: "smooth" });

function filterProducts(category, element) {
    if(element) {
        document.querySelectorAll('nav ul li a').forEach(l => l.classList.remove('active-nav'));
        element.classList.add('active-nav');
    }
    document.querySelectorAll('.product-grid .card').forEach(p => {
        p.style.display = (category === 'all' || p.getAttribute('data-category') === category) ? '' : 'none';
    });
}
// ==========================================
// 5. CHỨC NĂNG THANH TOÁN (LƯU ĐƠN HÀNG VÀO LOCAL STORAGE)
// ==========================================
window.thucHienThanhToan = function() {
    // 1. Kiểm tra giỏ hàng trống
    if (danhSachGioHang.length === 0) {
        alert("Giỏ hàng của bạn đang trống! Hãy chọn vài bó hoa đẹp nhé 🌸");
        return;
    }
    
    // 2. Lấy số tiền
    let tongTien = document.getElementById('cartTotal').innerText;
    
    // 3. Hỏi xác nhận
    let xacNhan = confirm(`Xác nhận chốt đơn?\nTổng thanh toán của bạn là: ${tongTien} VNĐ`);
    
    if (xacNhan) {
        // Lấy tên user đang đăng nhập
        let user = localStorage.getItem("currentUser") || "Khách Vãng Lai";

        // Tạo gói hàng với mã ID ngẫu nhiên
        let donHangMoi = {
            id: "DH" + Math.floor(Math.random() * 1000000), // Tạo mã đơn ngẫu nhiên
            khach_hang: user,
            tong_tien: tongTien,
            danh_sach_hoa: danhSachGioHang,
            thoi_gian: new Date().toLocaleString("vi-VN"),
            trang_thai: "Đang chờ xử lý"
        };

        // Đổi trạng thái nút bấm
        let btnThanhToan = document.querySelector(".cart-footer .btn-main");
        let chuCu = btnThanhToan.innerText;
        btnThanhToan.innerText = "⏳ Đang gửi đơn hàng...";
        btnThanhToan.disabled = true;

        // Giả lập độ trễ mạng 1 giây
        setTimeout(() => {
            // Lấy kho đơn hàng cũ từ máy tính ra (nếu chưa có thì tạo mảng rỗng)
            let danhSachDonHang = JSON.parse(localStorage.getItem("khoDonHang")) || [];
            
            // Nhét đơn hàng mới vào kho
            danhSachDonHang.push(donHangMoi);
            
            // Cất kho trở lại vào máy tính
            localStorage.setItem("khoDonHang", JSON.stringify(danhSachDonHang));

            alert("🎉 Lên đơn THÀNH CÔNG! Mã đơn: " + donHangMoi.id);
            
            // Xóa sạch giỏ hàng
            danhSachGioHang = [];
            capNhatGiaoDienGioHang(); 
            
            // Đóng menu
            document.getElementById("cartSidebar").classList.remove("open");
            document.getElementById("cartOverlay").classList.remove("show");

            // Trả lại nút
            btnThanhToan.innerText = chuCu;
            btnThanhToan.disabled = false;

            // In bí mật ra Console
            console.log("📦 TỔNG HỢP CÁC ĐƠN HÀNG ĐÃ ĐẶT:");
            console.log(danhSachDonHang);

        }, 1000);
    }
}
// ==========================================
// 6. TÍNH NĂNG TÌM KIẾM CÓ GỢI Ý (AUTO-SUGGEST)
// ==========================================
const searchInput = document.getElementById("searchInput");
const searchSuggestions = document.getElementById("searchSuggestions");

// 1. Khi khách hàng gõ từng chữ vào ô tìm kiếm
searchInput.addEventListener("input", function() {
    let tuKhoa = this.value.trim().toLowerCase();
    searchSuggestions.innerHTML = ""; // Xóa các gợi ý cũ

    if(tuKhoa === "" || !window.khoHoaGlobal) {
        searchSuggestions.style.display = "none";
        return;
    }

    // Lọc trong kho hoa xem có tên nào chứa chữ vừa gõ không
    let ketQua = window.khoHoaGlobal.filter(hoa => hoa.name.toLowerCase().includes(tuKhoa));

    if(ketQua.length > 0) {
        searchSuggestions.style.display = "flex"; // Hiện khung gợi ý lên
        ketQua.forEach(hoa => {
            let div = document.createElement("div");
            div.style.padding = "10px";
            div.style.cursor = "pointer";
            div.style.borderBottom = "1px solid #eee";
            div.style.fontSize = "13px";
            div.style.display = "flex";
            div.style.alignItems = "center";
            div.style.gap = "10px";
            
            // Render ảnh nhỏ kế bên tên hoa
            let hinhAnh = hoa.image || "https://images.pexels.com/photos/36431078/pexels-photo-36431078.jpeg";
            div.innerHTML = `<img src="${hinhAnh}" style="width:30px; height:30px; object-fit:cover; border-radius:5px;"> <span>${hoa.name}</span>`;
            
            // Hiệu ứng rê chuột (Hover)
            div.onmouseenter = () => div.style.background = "#fff0f3";
            div.onmouseleave = () => div.style.background = "white";

            // Khi click chuột vào 1 gợi ý
            div.onclick = function() {
                searchInput.value = hoa.name; // Điền chữ lên ô input
                searchSuggestions.style.display = "none"; // Giấu khung đi
                hienThiKetQuaTimKiem(hoa.name.toLowerCase()); // Chạy hàm tìm kiếm
            };
            
            searchSuggestions.appendChild(div);
        });
    } else {
        searchSuggestions.style.display = "none";
    }
});

// 2. Khi bấm phím Enter
searchInput.addEventListener("keypress", function(e) {
    if(e.key === "Enter") {
        e.preventDefault();
        searchSuggestions.style.display = "none";
        hienThiKetQuaTimKiem(this.value.trim().toLowerCase());
    }
});

// 3. Khi bấm vào icon kính lúp
document.getElementById("searchBtn").onclick = function() {
    searchSuggestions.style.display = "none";
    hienThiKetQuaTimKiem(searchInput.value.trim().toLowerCase());
};

// 4. Ẩn khung gợi ý khi click ra vùng khác trên màn hình
document.addEventListener("click", function(e) {
    if(!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
        searchSuggestions.style.display = "none";
    }
});

// 5. Hàm cuộn trang và hiển thị kết quả
function hienThiKetQuaTimKiem(tuKhoa) {
    // Trượt màn hình xuống khu vực sản phẩm
    document.querySelector(".container").scrollIntoView({ behavior: "smooth" });
    
    let grid = document.getElementById('productGrid');
    
    // Nếu xóa trắng ô search rồi Enter thì trả lại toàn bộ hoa
    if(tuKhoa === "") {
        filterProducts('all', document.querySelector('nav ul li a')); 
        return;
    }

    // Lọc lại kho hoa một lần nữa
    let ketQua = window.khoHoaGlobal.filter(hoa => hoa.name.toLowerCase().includes(tuKhoa));
    
    grid.innerHTML = ''; // Xóa sạch grid hiện tại
    
    if(ketQua.length === 0) {
        grid.innerHTML = '<p style="text-align: center; width: 100%; font-weight:bold; color: #d63384;">Xin lỗi, chúng tôi không tìm thấy bó hoa nào phù hợp 🌸</p>';
        return;
    }

    // Đổ các bông hoa khớp với tìm kiếm ra màn hình
    ketQua.forEach(p => {
        let catId = p.category_id || "hoa-bo";
        let hinhAnh = p.image || "https://images.pexels.com/photos/36431078/pexels-photo-36431078.jpeg";
        let giaTien = p.price ? p.price.toLocaleString('vi-VN') : "0";

        grid.innerHTML += `
            <div class="card" data-category="${catId}">
                <img src="${hinhAnh}" alt="${p.name}" style="cursor:pointer" onclick="openDetailAPI('${p.name}', '${giaTien}', '${hinhAnh}')">
                <h3 style="cursor:pointer" onclick="openDetailAPI('${p.name}', '${giaTien}', '${hinhAnh}')">${p.name}</h3>
                <p class="price">${giaTien} VNĐ</p>
                <button class="btn-buy" onclick="addToCartAPI('${p.name}', '${giaTien} VNĐ', '${hinhAnh}')">Thêm vào giỏ</button>
            </div>
        `;
    });
    
    // Đổi màu menu thành chữ "Tất Cả" để logic không bị chọi nhau
    document.querySelectorAll('nav ul li a').forEach(l => l.classList.remove('active-nav'));
    document.querySelector('nav ul li a').classList.add('active-nav');
}