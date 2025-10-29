window.addEventListener("DOMContentLoaded",() =>{
    const form = document.querySelector("#form");
    const errorMessage = document.querySelector(".errorMessage");
    const nameInput = document.querySelector("#nameInput");
    const emailInput = document.querySelector("#emailInput");
    const passwordInput = document.querySelector("#passwordInput");
    const confirmPassword = document.querySelector("#confirmPassword")
    const checked = document.querySelector(".checked")

    form.addEventListener("submit", (e)=>{
        e.preventDefault()
        let errors = []

        if(confirmPassword){
            errors = getSignUp(
                nameInput.value.trim(),
                emailInput.value.trim(),
                passwordInput.value,
                confirmPassword.value
            )

            if(errors.length === 0){
                const userData = localStorage.setItem("user", JSON.stringify({
                    name: nameInput.value.trim(),
                    email: emailInput.value.trim(),
                    password: passwordInput.value,
                }))
                window.location.href = "login.html"
            }
        }else{
            errors = getLogin(
                nameInput.value.trim(),
                emailInput.value.trim(),
                passwordInput.value,
            );

            if(errors.length === 0){
                const data = JSON.parse(localStorage.getItem("user")) || [];

                if(data && data.name === nameInput.value.trim() && data.email === emailInput.value.trim() && data.password === passwordInput.value){
                    window.location.href = "quickNote.htm"
                }else{
                    errors.push("Invalid Email Or Password")
                    errorMessage.textContent = errors.join(". ")
                }
            }
        }

        if(errors.length > 0){
            errorMessage.textContent = errors.join(". ")
        }
    })

    function getLogin(name, email, password){
        let errors = []

        if(!name){
            errors.push("Name is required");
            nameInput.parentElement.classList.add("active")
        }
        if(!email){
            errors.push("Email is required");
            emailInput.parentElement.classList.add("active")
        }
        if(!passwordInput){
            errors.push("Password is required");
            passwordInput.parentElement.classList.add("active")
        }else if(password.length < 8){
            errors.push("Password must be greater than 8 characters")
            passwordInput.parentElement.classList.add("active")
        }
        return errors;
    }

    function getSignUp(name, email, password, repeatPassword){
        let errors = [];

        if(!name){
            errors.push("Name is required");
            nameInput.parentElement.classList.add("active")
        }
        if(!email){
            errors.push("Email is required");
            emailInput.parentElement.classList.add("active")
        }
        if(!passwordInput){
            errors.push("Password is required");
            passwordInput.parentElement.classList.add("active")
        }else if(password.length < 8){
            errors.push("Password must be greater than 8 characters")
            passwordInput.parentElement.classList.add("active")
        }
        if(!repeatPassword){
            errors.push("Confirm your password");
            confirmPassword.parentElement.classList.add("active")
        }else if(password !== repeatPassword){
            errors.push("Incorrect password, Pls try and input the correct password")
            passwordInput.parentElement.classList.add("active")
            confirmPassword.parentElement.classList.add("active")
        }
        return errors;
    }

    const allOption = [nameInput, emailInput, passwordInput, confirmPassword].filter(Boolean)
    allOption.forEach((btn)=>{
        btn.addEventListener("click", ()=>{
            if(btn.parentElement.classList.contains("active")){
                btn.parentElement.classList.remove("active")
            }
        })
    })
})
