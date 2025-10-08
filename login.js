// Get DOM elements
const loginForm = document.getElementById("loginForm")
const usernameInput = document.getElementById("username")
const passwordInput = document.getElementById("password")
const loginButton = document.getElementById("loginButton")
const buttonText = document.getElementById("buttonText")
const loadingSpinner = document.getElementById("loadingSpinner")
const errorMessage = document.getElementById("errorMessage")
const successMessage = document.getElementById("successMessage")

// Check if user is already logged in
if (localStorage.getItem("userFirstName")) {
  window.location.href = "recipes.html"
}

// Handle form submission
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault()

  const username = usernameInput.value.trim()
  const password = passwordInput.value.trim()

  // Validate inputs
  if (!username || !password) {
    showError("Please enter both username and password")
    return
  }

  // Show loading state
  setLoadingState(true)
  hideMessages()

  // Check registered users from localStorage
  const registeredUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]");
  const localUser = registeredUsers.find(u => u.username === username && u.password === password);

  if (localUser) {
      localStorage.setItem("userFirstName", localUser.firstName);
      window.location.href = "recipes.html";
      return;
  }


  try {
    // Fetch all users from API
    const response = await fetch("https://dummyjson.com/users")

    if (!response.ok) {
      throw new Error("Failed to connect to the server")
    }

    const data = await response.json()
    const users = data.users

    // Find user with matching username
    const user = users.find((u) => u.username === username)

    if (!user) {
      showError("Username not found. Please check your credentials.")
      setLoadingState(false)
      return
    }

    // Verify password (in real app, this would be done server-side)
    if (user.password !== password) {
      showError("Incorrect password. Please try again.")
      setLoadingState(false)
      return
    }

    // Login successful
    showSuccess("Login successful! Redirecting...")

    // Store user's first name in localStorage
    localStorage.setItem("userFirstName", user.firstName)
    localStorage.setItem("userId", user.id)

    // Redirect to recipes page after a short delay
    setTimeout(() => {
      window.location.href = "recipes.html"
    }, 1500)
  } catch (error) {
    console.error("Login error:", error)
    showError("Connection error. Please check your internet and try again.")
    setLoadingState(false)
  }
})

// Helper function to show error message
function showError(message) {
  errorMessage.textContent = message
  errorMessage.style.display = "block"
  successMessage.style.display = "none"
}

// Helper function to show success message
function showSuccess(message) {
  successMessage.textContent = message
  successMessage.style.display = "block"
  errorMessage.style.display = "none"
}

// Helper function to hide all messages
function hideMessages() {
  errorMessage.style.display = "none"
  successMessage.style.display = "none"
}

// Helper function to set loading state
function setLoadingState(isLoading) {
  loginButton.disabled = isLoading
  buttonText.style.display = isLoading ? "none" : "inline"
  loadingSpinner.style.display = isLoading ? "inline-block" : "none"
}
