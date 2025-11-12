// 模擬帳號儲存用 localStorage
const STORAGE_KEY = "C2CUser";

function saveUser(user) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

function getUser() {
	return JSON.parse(localStorage.getItem(STORAGE_KEY));
}

// ✅ 註冊
const registerForm = document.querySelector("#registerForm");
if (registerForm) {
	registerForm.addEventListener("submit", (e) => {
		e.preventDefault();
		const email = e.target.email.value.trim();
		const password = e.target.password.value.trim();
		const confirmPassword = e.target.confirmPassword.value.trim();

		if (password !== confirmPassword) {
			alert("兩次密碼不一致");
			return;
		}

		const existing = getUser();
		if (existing && existing.email === email) {
			alert("此帳號已存在");
			return;
		}

		saveUser({ email, password });
		alert("註冊成功，請登入！");
		window.location.href = "login.html";
	});
}

// ✅ 登入
const loginForm = document.querySelector("#loginForm");
if (loginForm) {
	loginForm.addEventListener("submit", (e) => {
		e.preventDefault();
		const email = e.target.email.value.trim();
		const password = e.target.password.value.trim();
		const user = getUser();

		if (user && user.email === email && user.password === password) {
			alert("登入成功！");
			localStorage.setItem("isLoggedIn", "true");
			localStorage.setItem("userRole", user.role || "buyer"); // 預設買家
			localStorage.setItem("C2CUser", JSON.stringify(user));
			window.location.href = "index.html";
		} else {
			alert("帳號或密碼錯誤");
		}
	});
}
