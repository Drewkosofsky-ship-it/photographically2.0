const authForm = document.getElementById("authForm");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const nameField = document.getElementById("nameField");
const displayNameInput = document.getElementById("displayName");
const submitButton = document.getElementById("submitButton");
const authMessage = document.getElementById("authMessage");

let currentMode = "login";

// Switch between login and signup
loginTab.addEventListener("click", () => {
    currentMode = "login";
    updateForm();
});

signupTab.addEventListener("click", () => {
    currentMode = "signup";
    updateForm();
});

function updateForm() {
    const isSignup = currentMode === "signup";

    loginTab.classList.toggle("active", !isSignup);
    signupTab.classList.toggle("active", isSignup);

    nameField.classList.toggle("hidden", !isSignup);
    displayNameInput.required = isSignup;

    submitButton.textContent = isSignup
        ? "Create Account"
        : "Login";

    authMessage.textContent = "";
}

// Submit login or signup
authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const displayName = displayNameInput.value.trim();

    if (currentMode === "signup" && !displayName) {
        authMessage.textContent = "Please enter a display name.";
        return;
    }

    submitButton.disabled = true;
    authMessage.textContent = "Please wait...";

    try {
        if (currentMode === "signup") {

            const { data, error } =
                await supabaseClient.auth.signUp({
                    email: email,
                    password: password,
                    options: {
                        data: {
                            display_name: displayName
                        }
                    }
                });

            if (error) throw error;

            if (data.session) {
                authMessage.textContent =
                    "Account created! Taking you to Photographically...";

                window.location.href = "index.html";
            } else {
                authMessage.textContent =
                    "Account created! Check your email for a confirmation link before logging in.";
            }

        } else {

            const { error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) throw error;

            authMessage.textContent = "Login successful!";

            window.location.href = "index.html";
        }

    } catch (error) {
        authMessage.textContent = error.message;
    }

    submitButton.disabled = false;
});